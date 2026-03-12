import { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import {
  calculateHoursWithLunch,
  getLunchOverlapMinutes,
  getRecordDateKey,
  recordMatchesDate,
  toDateValue
} from './recordsUtils';
import './Records.css';

const Records = ({ selectedUser }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryStats, setSummaryStats] = useState({
    totalRecords: 0,
    totalHours: 0,
    totalBreakMinutes: 0,
    earliestTimeIn: null,
    latestTimeOut: null
  });
  const [summaryByEmployee, setSummaryByEmployee] = useState([]);

  useEffect(() => {
    fetchRecords();
  }, [dateFilter]);

  useEffect(() => {
    fetchSummary();
  }, [selectedUser]);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const dateKey = dateFilter;
      const baseRef = collection(db, 'dtr');
      let allRecords = [];

      if (selectedUser?.isAdmin) {
        const byDateSnap = await getDocs(query(baseRef, where('dateKey', '==', dateKey)));
        allRecords = byDateSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        if (allRecords.length === 0) {
          const fallbackSnap = await getDocs(baseRef);
          allRecords = fallbackSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
            .filter(record => recordMatchesDate(record, dateKey));
        }
      } else {
        const byUserDateSnap = await getDocs(query(
          baseRef,
          where('userId', '==', selectedUser?.id || '')
        ));
        allRecords = byUserDateSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(record => recordMatchesDate(record, dateKey));
      }

      allRecords = allRecords.sort((a, b) => (a.userName || '').localeCompare(b.userName || ''));

      // Filter logs based on user type
      let userRecords = allRecords;
      
      // If not admin, filter to only show selected user's records
      if (!selectedUser?.isAdmin) {
        userRecords = allRecords.filter(record => (record.userId || '') === selectedUser?.id);
      }

      setLogs(userRecords);
    } catch (error) {
      console.error('Error fetching records:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    setSummaryLoading(true);
    try {
      const baseRef = collection(db, 'dtr');
      let records = [];

      if (selectedUser?.isAdmin) {
        const snap = await getDocs(baseRef);
        records = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      } else {
        const snap = await getDocs(query(baseRef, where('userId', '==', selectedUser?.id || '')));
        records = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      }

      if (selectedUser?.isAdmin) {
        const byEmployee = new Map();

        records.forEach(record => {
          const userId = record.userId || 'unknown';
          const userName = record.userName || 'Unknown';
          const key = `${userId}::${userName}`;

          const timeIn = toDateValue(record.timeIn);
          const timeOut = toDateValue(record.timeOut);
          const breakOut = toDateValue(record.breakOut);
          const breakIn = toDateValue(record.breakIn);

          if (!byEmployee.has(key)) {
            byEmployee.set(key, {
              userId,
              userName,
              earliestTimeIn: null,
              earliestBreakOut: null,
              latestBreakIn: null,
              latestTimeOut: null,
              totalHours: 0
            });
          }

          const agg = byEmployee.get(key);
          if (timeIn && (!agg.earliestTimeIn || timeIn < agg.earliestTimeIn)) agg.earliestTimeIn = timeIn;
          if (breakOut && (!agg.earliestBreakOut || breakOut < agg.earliestBreakOut)) agg.earliestBreakOut = breakOut;
          if (breakIn && (!agg.latestBreakIn || breakIn > agg.latestBreakIn)) agg.latestBreakIn = breakIn;
          if (timeOut && (!agg.latestTimeOut || timeOut > agg.latestTimeOut)) agg.latestTimeOut = timeOut;

          if (timeIn && timeOut) {
            const hours = calculateHoursWithLunch(timeIn, timeOut, breakOut, breakIn);
            if (hours > 0) agg.totalHours += hours;
          }
        });

        const list = Array.from(byEmployee.values()).sort((a, b) =>
          (a.userName || '').localeCompare(b.userName || '')
        );

        setSummaryByEmployee(list);
        setSummaryStats({
          totalRecords: records.length,
          totalHours: 0,
          totalBreakMinutes: 0,
          earliestTimeIn: null,
          latestTimeOut: null
        });
      } else {
        let totalHours = 0;
        let totalBreakMinutes = 0;
        let earliestTimeIn = null;
        let latestTimeOut = null;

        records.forEach(record => {
          const timeIn = toDateValue(record.timeIn);
          const timeOut = toDateValue(record.timeOut);
          const breakOut = toDateValue(record.breakOut);
          const breakIn = toDateValue(record.breakIn);

          if (timeIn && (!earliestTimeIn || timeIn < earliestTimeIn)) earliestTimeIn = timeIn;
          if (timeOut && (!latestTimeOut || timeOut > latestTimeOut)) latestTimeOut = timeOut;

          if (timeIn && timeOut) {
            let hours = (timeOut - timeIn) / (1000 * 60 * 60);
            if (breakOut && breakIn) {
              const breakMinutes = (breakIn - breakOut) / (1000 * 60);
              totalBreakMinutes += breakMinutes;
              hours -= breakMinutes / 60;
            }
            const lunchMinutes = getLunchOverlapMinutes(timeIn, timeOut);
            if (lunchMinutes > 0) {
              hours -= lunchMinutes / 60;
            }
            if (hours > 0) totalHours += hours;
          }
        });

        setSummaryByEmployee([]);
        setSummaryStats({
          totalRecords: records.length,
          totalHours,
          totalBreakMinutes,
          earliestTimeIn,
          latestTimeOut
        });
      }
    } catch (error) {
      console.error('Error fetching summary:', error);
    } finally {
      setSummaryLoading(false);
    }
  };

  return (
    <div className="records-container">
      <div className="records-header">
        <h2>Time Records</h2>
        {!selectedUser?.isAdmin && (
          <div className="date-filter">
            <label htmlFor="date-picker">Filter by Date:</label>
            <input
              id="date-picker"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="date-input"
            />
          </div>
        )}
      </div>

      {!selectedUser?.isAdmin && (
        loading ? (
          <p className="loading">Loading records...</p>
        ) : (
          <div className="table-wrapper">
            <table className="records-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>User</th>
                  <th>Photo (Time In)</th>
                  <th>Time In</th>
                  <th>Photo (Break Out)</th>
                  <th>Break Out</th>
                  <th>Photo (Break In)</th>
                  <th>Break In</th>
                  <th>Photo (Time Out)</th>
                  <th>Time Out</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="no-records">
                      No time records found for this date
                    </td>
                  </tr>
                ) : (
                  logs.map((record) => (
                    <tr key={record.id || `${record.userId}-${record.timeIn || ''}`} className="record-row">
                      <td className="date-cell">
                        {getRecordDateKey(record) || '-'}
                      </td>
                      <td className="user-cell">
                        {record.userName}
                      </td>
                      <td className="photo-cell">
                        {record.timeInPhoto ? (
                          <img
                            src={record.timeInPhoto}
                            alt={`${record.userName} time in`}
                            className="timein-photo"
                          />
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="action-value-cell">
                        {record.timeIn ? record.timeIn.toDate ? record.timeIn.toDate().toLocaleTimeString() : record.timeIn.toLocaleTimeString() : '-'}
                      </td>
                      <td className="photo-cell">
                        {record.breakOutPhoto ? (
                          <img
                            src={record.breakOutPhoto}
                            alt={`${record.userName} break out`}
                            className="timein-photo"
                          />
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="action-value-cell">
                        {record.breakOut ? record.breakOut.toDate ? record.breakOut.toDate().toLocaleTimeString() : record.breakOut.toLocaleTimeString() : '-'}
                      </td>
                      <td className="photo-cell">
                        {record.breakInPhoto ? (
                          <img
                            src={record.breakInPhoto}
                            alt={`${record.userName} break in`}
                            className="timein-photo"
                          />
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="action-value-cell">
                        {record.breakIn ? record.breakIn.toDate ? record.breakIn.toDate().toLocaleTimeString() : record.breakIn.toLocaleTimeString() : '-'}
                      </td>
                      <td className="photo-cell">
                        {record.timeOutPhoto ? (
                          <img
                            src={record.timeOutPhoto}
                            alt={`${record.userName} time out`}
                            className="timein-photo"
                          />
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="action-value-cell">
                        {record.timeOut ? record.timeOut.toDate ? record.timeOut.toDate().toLocaleTimeString() : record.timeOut.toLocaleTimeString() : '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )
      )}

      <div className="records-summary">
        <h3>{selectedUser?.isAdmin ? 'Summary (All Users, All Dates)' : 'Summary (Your Records, All Dates)'}</h3>
        {summaryLoading ? (
          <p className="loading">Loading summary...</p>
        ) : selectedUser?.isAdmin ? (
          summaryByEmployee.length === 0 ? (
            <p className="no-records">No summary data available</p>
          ) : (
            <div className="table-wrapper">
              <table className="records-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Time In</th>
                    <th>Break Out</th>
                    <th>Break In</th>
                    <th>Time Out</th>
                    <th>Total Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {summaryByEmployee.map(emp => (
                    <tr key={`${emp.userId}-${emp.userName}`} className="record-row">
                      <td className="user-cell">{emp.userName}</td>
                      <td className="action-value-cell">{emp.earliestTimeIn ? emp.earliestTimeIn.toLocaleTimeString() : '-'}</td>
                      <td className="action-value-cell">{emp.earliestBreakOut ? emp.earliestBreakOut.toLocaleTimeString() : '-'}</td>
                      <td className="action-value-cell">{emp.latestBreakIn ? emp.latestBreakIn.toLocaleTimeString() : '-'}</td>
                      <td className="action-value-cell">{emp.latestTimeOut ? emp.latestTimeOut.toLocaleTimeString() : '-'}</td>
                      <td className="action-value-cell">{emp.totalHours > 0 ? emp.totalHours.toFixed(2) : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          <div className="summary-stats">
            {(() => {
              if (summaryStats.totalRecords === 0) {
                return (
                  <div className="stat-item">
                    <span className="stat-label">Total Records:</span>
                    <span className="stat-value">0</span>
                  </div>
                );
              }

              return (
                <>
                  <div className="stat-item">
                    <span className="stat-label">Total Records:</span>
                    <span className="stat-value">{summaryStats.totalRecords}</span>
                  </div>
                  {summaryStats.earliestTimeIn && (
                    <div className="stat-item">
                      <span className="stat-label">Earliest Clock In:</span>
                      <span className="stat-value">{summaryStats.earliestTimeIn.toLocaleTimeString()}</span>
                    </div>
                  )}
                  {summaryStats.latestTimeOut && (
                    <div className="stat-item">
                      <span className="stat-label">Latest Clock Out:</span>
                      <span className="stat-value">{summaryStats.latestTimeOut.toLocaleTimeString()}</span>
                    </div>
                  )}
                  {summaryStats.totalBreakMinutes > 0 && (
                    <div className="stat-item">
                      <span className="stat-label">Break Duration:</span>
                      <span className="stat-value">{summaryStats.totalBreakMinutes.toFixed(0)} minutes</span>
                    </div>
                  )}
                  {summaryStats.totalHours > 0 && (
                    <div className="stat-item highlight">
                      <span className="stat-label">Hours Worked:</span>
                      <span className="stat-value">{summaryStats.totalHours.toFixed(2)} hrs</span>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};

export default Records;
