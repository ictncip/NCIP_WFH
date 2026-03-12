import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import './UserLogs.css';

const UserLogs = ({ selectedUser, onBack }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [todayLogs, setTodayLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchTodayLogs();
  }, [selectedUser]);

  const fetchTodayLogs = async () => {
    setLoading(true);
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const q = query(
        collection(db, 'dtr'),
        where('timestamp', '>=', Timestamp.fromDate(today)),
        where('timestamp', '<', Timestamp.fromDate(tomorrow))
      );

      const snapshot = await getDocs(q);
      const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTodayLogs(logs.sort((a, b) => a.timestamp.toDate() - b.timestamp.toDate()));
      updateStatus(logs);
    } catch (error) {
      console.error('Error fetching logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = (logs) => {
    if (logs.length === 0) {
      setStatus('idle');
    } else {
      const lastLog = logs[logs.length - 1];
      if (lastLog.type === 'time_in') {
        setStatus('working');
      } else if (lastLog.type === 'time_out') {
        setStatus('offline');
      } else if (lastLog.type === 'break_out') {
        setStatus('on_break');
      } else if (lastLog.type === 'break_in') {
        setStatus('working');
      }
    }
  };

  const getLogIcon = (type) => {
    const icons = {
      time_in: '⏰',
      time_out: '👋',
      break_out: '☕',
      break_in: '🏃'
    };
    return icons[type] || '📌';
  };

  const getLogLabel = (type) => {
    const labels = {
      time_in: 'Time In',
      time_out: 'Time Out',
      break_out: 'Break Out',
      break_in: 'Break In'
    };
    return labels[type] || type;
  };

  return (
    <div className="user-logs-container">
      <div className="logs-header">
        <div className="header-left">
          <button className="back-btn" onClick={onBack}>← Select Another User</button>
          <h1>{selectedUser.name}</h1>
          <p>Time Logs for Today</p>
        </div>
        <div className="time-display">
          <div className="digital-time">{currentTime.toLocaleTimeString()}</div>
          <div className="date-display">{currentTime.toLocaleDateString()}</div>
        </div>
      </div>

      <div className="status-container">
        <div className={`status-indicator ${status}`}>
          {status.replace('_', ' ').toUpperCase()}
        </div>
      </div>

      <div className="logs-section">
        <h2>Today's Time Records</h2>
        {loading ? (
          <p className="loading">Loading logs...</p>
        ) : todayLogs.length === 0 ? (
          <p className="no-logs">No time records yet for today</p>
        ) : (
          <div className="logs-timeline">
            {todayLogs.map((log, index) => (
              <div key={log.id} className="log-item">
                <div className="log-marker">
                  <div className="marker-dot"></div>
                  {index < todayLogs.length - 1 && <div className="marker-line"></div>}
                </div>
                <div className="log-content">
                  <div className="log-action">
                    <span className="log-icon">{getLogIcon(log.type)}</span>
                    <span className="log-type">{getLogLabel(log.type)}</span>
                  </div>
                  <div className="log-time">
                    {log.timestamp.toDate().toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="summary-section">
        {todayLogs.length > 0 && (
          <div className="summary-card">
            <h3>Today's Summary</h3>
            <div className="summary-items">
              {(() => {
                const timeIn = todayLogs.find(l => l.type === 'time_in');
                const timeOut = todayLogs.find(l => l.type === 'time_out');
                const breakOut = todayLogs.find(l => l.type === 'break_out');
                const breakIn = todayLogs.find(l => l.type === 'break_in');

                let hoursWorked = 0;
                if (timeIn && timeOut) {
                  hoursWorked = (timeOut.timestamp.toDate() - timeIn.timestamp.toDate()) / (1000 * 60 * 60);
                  if (breakOut && breakIn) {
                    const breakTime = (breakIn.timestamp.toDate() - breakOut.timestamp.toDate()) / (1000 * 60 * 60);
                    hoursWorked -= breakTime;
                  }
                }

                return (
                  <>
                    {timeIn && (
                      <div className="summary-item">
                        <span className="summary-label">Started at:</span>
                        <span className="summary-value">{timeIn.timestamp.toDate().toLocaleTimeString()}</span>
                      </div>
                    )}
                    {timeOut && (
                      <div className="summary-item">
                        <span className="summary-label">Ended at:</span>
                        <span className="summary-value">{timeOut.timestamp.toDate().toLocaleTimeString()}</span>
                      </div>
                    )}
                    {breakOut && breakIn && (
                      <div className="summary-item">
                        <span className="summary-label">Break time:</span>
                        <span className="summary-value">
                          {((breakIn.timestamp.toDate() - breakOut.timestamp.toDate()) / (1000 * 60)).toFixed(0)} minutes
                        </span>
                      </div>
                    )}
                    {hoursWorked > 0 && (
                      <div className="summary-item highlight">
                        <span className="summary-label">Hours worked:</span>
                        <span className="summary-value">{hoursWorked.toFixed(2)} hours</span>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserLogs;
