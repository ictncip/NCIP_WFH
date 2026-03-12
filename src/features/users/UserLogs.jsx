import { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { doc, getDoc } from 'firebase/firestore';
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
    if (!selectedUser) return;
    setLoading(true);
    try {
      const dateKey = getDateKey(new Date());
      const docRef = doc(db, 'dtr', `${selectedUser.id}_${dateKey}`);
      const snap = await getDoc(docRef);
      if (!snap.exists()) {
        setTodayLogs([]);
        setStatus('idle');
        return;
      }
      const record = snap.data();
      const entries = recordToEntries(record);
      setTodayLogs(entries);
      updateStatus(record);
    } catch (error) {
      console.error('Error fetching logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = (record) => {
    if (!record || (!record.timeIn && !record.timeOut && !record.breakOut && !record.breakIn)) {
      setStatus('idle');
      return;
    }
    if (record.timeOut) {
      setStatus('offline');
      return;
    }
    if (record.breakOut && !record.breakIn) {
      setStatus('on_break');
      return;
    }
    if (record.timeIn || record.breakIn) {
      setStatus('working');
      return;
    }
    setStatus('idle');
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
              <div key={log.type} className="log-item">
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
                    {toDateValue(log.timestamp).toLocaleTimeString()}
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
                  hoursWorked = (toDateValue(timeOut.timestamp) - toDateValue(timeIn.timestamp)) / (1000 * 60 * 60);
                  if (breakOut && breakIn) {
                    const breakTime = (toDateValue(breakIn.timestamp) - toDateValue(breakOut.timestamp)) / (1000 * 60 * 60);
                    hoursWorked -= breakTime;
                  }
                }

                return (
                  <>
                    {timeIn && (
                      <div className="summary-item">
                        <span className="summary-label">Started at:</span>
                        <span className="summary-value">{toDateValue(timeIn.timestamp).toLocaleTimeString()}</span>
                      </div>
                    )}
                    {timeOut && (
                      <div className="summary-item">
                        <span className="summary-label">Ended at:</span>
                        <span className="summary-value">{toDateValue(timeOut.timestamp).toLocaleTimeString()}</span>
                      </div>
                    )}
                    {breakOut && breakIn && (
                      <div className="summary-item">
                        <span className="summary-label">Break time:</span>
                        <span className="summary-value">
                          {((toDateValue(breakIn.timestamp) - toDateValue(breakOut.timestamp)) / (1000 * 60)).toFixed(0)} minutes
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

const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const recordToEntries = (record) => {
  const entries = [];
  if (record.timeIn) entries.push({ type: 'time_in', timestamp: record.timeIn });
  if (record.breakOut) entries.push({ type: 'break_out', timestamp: record.breakOut });
  if (record.breakIn) entries.push({ type: 'break_in', timestamp: record.breakIn });
  if (record.timeOut) entries.push({ type: 'time_out', timestamp: record.timeOut });
  return entries.sort((a, b) => toDateValue(a.timestamp) - toDateValue(b.timestamp));
};

const toDateValue = (value) => {
  return value?.toDate ? value.toDate() : value;
};

export default UserLogs;
