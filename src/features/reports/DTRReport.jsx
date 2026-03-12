import { useState } from 'react';
import { db } from '../../firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { exportToExcel } from '../../utils/excelExport';
import { getOfficeDisplayName } from '../../utils/officeDirectory';
import { calculateHours, getDisplayName } from './reportsUtils';
import './DTRReport.css';

const DTRReport = () => {
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [officeFilter, setOfficeFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchReport = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, 'dtr'),
        where('dateKey', '>=', startDate),
        where('dateKey', '<=', endDate)
      );

      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        // day records contain dateKey and time fields
      }));

      // Group by user (id + name/email)
      const grouped = {};
      data.forEach(log => {
        const userId = log.userId || 'unknown';
        const userName = log.userName || '';
        const userEmail = log.userEmail || '';
        const displayName = getDisplayName({ userName, userEmail, userId });
        const officeName = getOfficeDisplayName(userEmail);
        const key = `${userId}::${displayName}`;
        if (!grouped[key]) {
          grouped[key] = {
            userId,
            name: displayName,
            email: userEmail,
            office: officeName,
            key,
            logs: []
          };
        }
        grouped[key].logs.push(log);
      });

      const reportList = Object.values(grouped).map(report => ({
        ...report,
        logs: report.logs.sort((a, b) => (a.dateKey || '').localeCompare(b.dateKey || ''))
      }));
      setReports(reportList);
    } catch (error) {
      console.error('Error fetching report:', error);
      alert('Error fetching report: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (rows.length === 0) {
      alert('No data to export');
      return;
    }
    const exportRows = rows.map(({ report, day }) => {
      const timeIn = day.timeIn?.toDate ? day.timeIn.toDate() : day.timeIn;
      const breakOut = day.breakOut?.toDate ? day.breakOut.toDate() : day.breakOut;
      const breakIn = day.breakIn?.toDate ? day.breakIn.toDate() : day.breakIn;
      const timeOut = day.timeOut?.toDate ? day.timeOut.toDate() : day.timeOut;
      const hours = calculateHours(timeIn, breakOut, breakIn, timeOut);

      return {
        name: report.name || 'Unknown',
        date: day.dateKey || (timeIn ? timeIn.toLocaleDateString() : ''),
        timeInPhoto: day.timeInPhoto || '',
        timeIn: timeIn ? timeIn.toLocaleTimeString() : '',
        breakOutPhoto: day.breakOutPhoto || '',
        breakOut: breakOut ? breakOut.toLocaleTimeString() : '',
        breakInPhoto: day.breakInPhoto || '',
        breakIn: breakIn ? breakIn.toLocaleTimeString() : '',
        timeOutPhoto: day.timeOutPhoto || '',
        timeOut: timeOut ? timeOut.toLocaleTimeString() : '',
        hours: hours.toFixed(2)
      };
    });

    exportToExcel(exportRows, startDate, endDate);
  };

  const officeOptions = reports
    .map(r => r.office || '')
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
  const uniqueOfficeOptions = Array.from(new Set(officeOptions));

  const term = searchTerm.trim().toLowerCase();
  const filteredReports = reports
    .filter(r => officeFilter === 'all' || (r.office || '') === officeFilter)
    .filter(r => !term || (r.name || '').toLowerCase().includes(term));

  const rows = filteredReports.flatMap(report =>
    report.logs.map(day => ({
      report,
      day
    }))
  );

  return (
    <div className="dtr-report">
      <div className="report-controls">
        <h2>DTR Report</h2>
        <div className="controls-row">
          <div className="date-input">
            <label>From:</label>
            <input 
              type="date" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="date-input">
            <label>To:</label>
            <input 
              type="date" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div className="date-input select-input">
            <label>Office:</label>
            <select
              value={officeFilter}
              onChange={(e) => setOfficeFilter(e.target.value)}
            >
              <option value="all">All Offices</option>
              {uniqueOfficeOptions.map(office => (
                <option key={office} value={office}>
                  {office}
                </option>
              ))}
            </select>
          </div>
          <div className="date-input">
            <label>Search:</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name"
            />
          </div>
          <button onClick={fetchReport} disabled={loading} className="fetch-btn">
            {loading ? 'Loading...' : 'Generate Report'}
          </button>
          <button 
            onClick={handleExport} 
            disabled={reports.length === 0}
            className="export-btn"
          >
            Export
          </button>
        </div>
      </div>

      {loading ? (
        <p className="loading">Loading report...</p>
      ) : (
        <div className="report-content">
          {rows.length === 0 ? (
            <p className="no-data">No data found for the selected period</p>
          ) : (
            <table className="report-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Date</th>
                  <th>Photo (Time In)</th>
                  <th>Time In</th>
                  <th>Photo (Break Out)</th>
                  <th>Break Out</th>
                  <th>Photo (Break In)</th>
                  <th>Break In</th>
                  <th>Photo (Time Out)</th>
                  <th>Time Out</th>
                  <th>Hours Work</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ report, day }, idx) => {
                  const timeIn = day.timeIn?.toDate ? day.timeIn.toDate() : day.timeIn;
                  const breakOut = day.breakOut?.toDate ? day.breakOut.toDate() : day.breakOut;
                  const breakIn = day.breakIn?.toDate ? day.breakIn.toDate() : day.breakIn;
                  const timeOut = day.timeOut?.toDate ? day.timeOut.toDate() : day.timeOut;
                  const hours = calculateHours(timeIn, breakOut, breakIn, timeOut);

                  return (
                    <tr key={`${report.key}-${day.dateKey || ''}-${idx}`}>
                      <td>{report.name || 'Unknown'}</td>
                      <td>{day.dateKey || (timeIn ? timeIn.toLocaleDateString() : '')}</td>
                      <td>
                        {day.timeInPhoto ? (
                          <img src={day.timeInPhoto} alt="Time in" className="report-photo" />
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>{timeIn ? timeIn.toLocaleTimeString() : '-'}</td>
                      <td>
                        {day.breakOutPhoto ? (
                          <img src={day.breakOutPhoto} alt="Break out" className="report-photo" />
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>{breakOut ? breakOut.toLocaleTimeString() : '-'}</td>
                      <td>
                        {day.breakInPhoto ? (
                          <img src={day.breakInPhoto} alt="Break in" className="report-photo" />
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>{breakIn ? breakIn.toLocaleTimeString() : '-'}</td>
                      <td>
                        {day.timeOutPhoto ? (
                          <img src={day.timeOutPhoto} alt="Time out" className="report-photo" />
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>{timeOut ? timeOut.toLocaleTimeString() : '-'}</td>
                      <td className="hours">{hours.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default DTRReport;
