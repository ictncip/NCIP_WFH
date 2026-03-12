import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import { exportToExcel } from '../utils/excelExport';
import './DTRReport.css';

const DTRReport = () => {
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      const q = query(
        collection(db, 'dtr'),
        where('timestamp', '>=', Timestamp.fromDate(start)),
        where('timestamp', '<=', Timestamp.fromDate(end))
      );

      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate()
      }));

      // Group by user
      const grouped = {};
      data.forEach(log => {
        if (!grouped[log.userId]) {
          grouped[log.userId] = {
            userId: log.userId,
            email: log.userEmail,
            logs: []
          };
        }
        grouped[log.userId].logs.push(log);
      });

      setReports(Object.values(grouped));
    } catch (error) {
      console.error('Error fetching report:', error);
      alert('Error fetching report: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (reports.length === 0) {
      alert('No data to export');
      return;
    }
    exportToExcel(reports, startDate, endDate);
  };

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
          <button onClick={fetchReport} disabled={loading} className="fetch-btn">
            {loading ? 'Loading...' : 'Generate Report'}
          </button>
          <button 
            onClick={handleExport} 
            disabled={reports.length === 0}
            className="export-btn"
          >
            📊 Export to Excel
          </button>
        </div>
      </div>

      {loading ? (
        <p className="loading">Loading report...</p>
      ) : (
        <div className="report-content">
          {reports.length === 0 ? (
            <p className="no-data">No data found for the selected period</p>
          ) : (
            reports.map(report => (
              <div key={report.userId} className="user-report">
                <h3>{report.email}</h3>
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Time In</th>
                      <th>Break Out</th>
                      <th>Break In</th>
                      <th>Time Out</th>
                      <th>Hours Worked</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupByDate(report.logs).map((day, idx) => {
                      const timeIn = day.find(l => l.type === 'time_in');
                      const breakOut = day.find(l => l.type === 'break_out');
                      const breakIn = day.find(l => l.type === 'break_in');
                      const timeOut = day.find(l => l.type === 'time_out');
                      const hours = calculateHours(timeIn, breakOut, breakIn, timeOut);

                      return (
                        <tr key={idx}>
                          <td>{timeIn?.timestamp.toLocaleDateString()}</td>
                          <td>{timeIn?.timestamp.toLocaleTimeString()}</td>
                          <td>{breakOut?.timestamp.toLocaleTimeString()}</td>
                          <td>{breakIn?.timestamp.toLocaleTimeString()}</td>
                          <td>{timeOut?.timestamp.toLocaleTimeString()}</td>
                          <td className="hours">{hours.toFixed(2)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

const groupByDate = (logs) => {
  const grouped = {};
  logs.forEach(log => {
    const date = log.timestamp.toLocaleDateString();
    if (!grouped[date]) grouped[date] = [];
    grouped[date].push(log);
  });
  return Object.values(grouped);
};

const calculateHours = (timeIn, breakOut, breakIn, timeOut) => {
  if (!timeIn || !timeOut) return 0;
  
  let totalMinutes = (timeOut.timestamp - timeIn.timestamp) / 60000;
  
  if (breakOut && breakIn) {
    const breakMinutes = (breakIn.timestamp - breakOut.timestamp) / 60000;
    totalMinutes -= breakMinutes;
  }
  
  return totalMinutes / 60;
};

export default DTRReport;
