import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, query, Timestamp } from 'firebase/firestore';
import './Records.css';

const Records = ({ selectedUser }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchRecords();
  }, [dateFilter]);

  const consolidateRecords = (logs, dateString) => {
    // Group logs by userId
    const groupedByUser = {};
    
    logs.forEach(log => {
      const userId = log.userId;
      if (!groupedByUser[userId]) {
        groupedByUser[userId] = {
          userId,
          userName: log.userName || log.userEmail?.split('@')[0] || 'Unknown',
          date: dateString,
          time_in: null,
          break_out: null,
          break_in: null,
          time_out: null
        };
      }
      
      if (log.type === 'time_in') groupedByUser[userId].time_in = log.timestamp;
      if (log.type === 'break_out') groupedByUser[userId].break_out = log.timestamp;
      if (log.type === 'break_in') groupedByUser[userId].break_in = log.timestamp;
      if (log.type === 'time_out') groupedByUser[userId].time_out = log.timestamp;
    });
    
    // Convert to array and return
    return Object.values(groupedByUser);
  };

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const selectedDate = new Date(dateFilter);
      selectedDate.setHours(0, 0, 0, 0);
      const nextDate = new Date(selectedDate);
      nextDate.setDate(nextDate.getDate() + 1);

      const q = query(
        collection(db, 'dtr'),
        // We fetch all logs and filter by date
      );

      const snapshot = await getDocs(q);
      let allLogs = snapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
          timestamp: doc.data().timestamp?.toDate()
        }))
        .filter(log => {
          const logDate = new Date(log.timestamp);
          logDate.setHours(0, 0, 0, 0);
          return logDate.getTime() === selectedDate.getTime();
        })
        .sort((a, b) => a.timestamp - b.timestamp);

      // Filter logs based on user type
      let userLogs = allLogs;
      
      // If not admin, filter to only show selected user's records
      if (!selectedUser?.isAdmin) {
        userLogs = allLogs.filter(log => {
          const logUserName = log.userName ? log.userName.toLowerCase() : '';
          const selectedUserName = selectedUser?.name ? selectedUser.name.toLowerCase() : '';
          return logUserName === selectedUserName;
        });
      }

      // Add sample data if no records found
      if (allLogs.length === 0) {
        const sampleDate = new Date(dateFilter);
        
        if (selectedUser?.isAdmin) {
          // Show all users' sample data for admin
          userLogs = [
            {
              id: 'sample_1',
              type: 'time_in',
              timestamp: new Date(sampleDate.getFullYear(), sampleDate.getMonth(), sampleDate.getDate(), 9, 33, 24),
              userName: 'Reyven Nichole Bay-an',
              userId: 'user_reyven'
            },
            {
              id: 'sample_5',
              type: 'time_in',
              timestamp: new Date(sampleDate.getFullYear(), sampleDate.getMonth(), sampleDate.getDate(), 9, 35, 0),
              userName: 'test1',
              userId: 'sample_user_1'
            },
            {
              id: 'sample_9',
              type: 'time_in',
              timestamp: new Date(sampleDate.getFullYear(), sampleDate.getMonth(), sampleDate.getDate(), 13, 0, 0),
              userName: 'test2',
              userId: 'sample_user_2'
            }
          ];
        } else {
          // Show sample data for the selected user only
          const selectedUserName = selectedUser?.name?.toLowerCase() || 'unknown';
          
          if (selectedUserName === 'reyven nichole bay-an') {
            userLogs = [
              {
                id: 'sample_1',
                type: 'time_in',
                timestamp: new Date(sampleDate.getFullYear(), sampleDate.getMonth(), sampleDate.getDate(), 9, 33, 24),
                userName: 'Reyven Nichole Bay-an',
                userId: 'user_reyven'
              }
            ];
          } else if (selectedUserName === 'test1') {
            userLogs = [
              {
                id: 'sample_5',
                type: 'time_in',
                timestamp: new Date(sampleDate.getFullYear(), sampleDate.getMonth(), sampleDate.getDate(), 9, 35, 0),
                userName: 'test1',
                userId: 'sample_user_1'
              }
            ];
          } else if (selectedUserName === 'test2') {
            userLogs = [
              {
                id: 'sample_9',
                type: 'time_in',
                timestamp: new Date(sampleDate.getFullYear(), sampleDate.getMonth(), sampleDate.getDate(), 13, 0, 0),
                userName: 'test2',
                userId: 'sample_user_2'
              }
            ];
          }
        }
      }

      // Consolidate records by user and date
      const consolidatedRecords = consolidateRecords(userLogs, dateFilter);
      setLogs(consolidatedRecords);
    } catch (error) {
      console.error('Error fetching records:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      time_in: '#4CAF50',
      time_out: '#f44336',
      break_out: '#FF9800',
      break_in: '#2196F3'
    };
    return colors[type] || '#999';
  };

  const getTypeLabel = (type) => {
    const labels = {
      time_in: 'Time In',
      time_out: 'Time Out',
      break_out: 'Break Out',
      break_in: 'Break In'
    };
    return labels[type] || type;
  };

  const getTypeIcon = (type) => {
    const icons = {
      time_in: '⏰',
      time_out: '👋',
      break_out: '☕',
      break_in: '🏃'
    };
    return icons[type] || '📌';
  };

  return (
    <div className="records-container">
      <div className="records-header">
        <h2>Time Records</h2>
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
      </div>

      {loading ? (
        <p className="loading">Loading records...</p>
      ) : (
        <div className="table-wrapper">
          <table className="records-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>User</th>
                <th>Time In</th>
                <th>Break Out</th>
                <th>Break In</th>
                <th>Time Out</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="no-records">
                    No time records found for this date
                  </td>
                </tr>
              ) : (
                logs.map((record, index) => (
                  <tr key={record.userId} className="record-row">
                    <td className="date-cell">
                      {new Date(record.date).toLocaleDateString()}
                    </td>
                    <td className="user-cell">
                      {record.userName}
                    </td>
                    <td className="action-value-cell">
                      {record.time_in ? record.time_in.toLocaleTimeString() : '-'}
                    </td>
                    <td className="action-value-cell">
                      {record.break_out ? record.break_out.toLocaleTimeString() : '-'}
                    </td>
                    <td className="action-value-cell">
                      {record.break_in ? record.break_in.toLocaleTimeString() : '-'}
                    </td>
                    <td className="action-value-cell">
                      {record.time_out ? record.time_out.toLocaleTimeString() : '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {logs.length > 0 && (
        <div className="records-summary">
          <h3>Summary for {new Date(dateFilter).toLocaleDateString()}</h3>
          <div className="summary-stats">
            {(() => {
              // Get the first record for summary if available
              const record = logs[0];
              if (!record) return null;

              let hoursWorked = 0;
              let breakDuration = 0;

              if (record.time_in && record.time_out) {
                hoursWorked = (record.time_out - record.time_in) / (1000 * 60 * 60);
                if (record.break_out && record.break_in) {
                  breakDuration = (record.break_in - record.break_out) / (1000 * 60);
                  hoursWorked -= breakDuration / 60;
                }
              }

              return (
                <>
                  <div className="stat-item">
                    <span className="stat-label">Total Records:</span>
                    <span className="stat-value">{logs.length}</span>
                  </div>
                  {record.time_in && (
                    <div className="stat-item">
                      <span className="stat-label">Earliest Clock In:</span>
                      <span className="stat-value">{record.time_in.toLocaleTimeString()}</span>
                    </div>
                  )}
                  {record.time_out && (
                    <div className="stat-item">
                      <span className="stat-label">Latest Clock Out:</span>
                      <span className="stat-value">{record.time_out.toLocaleTimeString()}</span>
                    </div>
                  )}
                  {breakDuration > 0 && (
                    <div className="stat-item">
                      <span className="stat-label">Break Duration:</span>
                      <span className="stat-value">{breakDuration.toFixed(0)} minutes</span>
                    </div>
                  )}
                  {hoursWorked > 0 && (
                    <div className="stat-item highlight">
                      <span className="stat-label">Hours Worked:</span>
                      <span className="stat-value">{hoursWorked.toFixed(2)} hrs</span>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

export default Records;
