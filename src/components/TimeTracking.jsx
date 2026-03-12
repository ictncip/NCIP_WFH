import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { collection, addDoc, query, where, getDocs, Timestamp } from 'firebase/firestore';
import './TimeTracking.css';

const TimeTracking = ({ selectedUser }) => {
  const { user } = useAuth();
  const [status, setStatus] = useState('idle');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [todayLogs, setTodayLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchTodayLogs();
  }, [user]);

  const fetchTodayLogs = async () => {
    if (!user) return;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const q = query(
      collection(db, 'dtr'),
      where('userId', '==', user.uid),
      where('timestamp', '>=', Timestamp.fromDate(today)),
      where('timestamp', '<', Timestamp.fromDate(tomorrow))
    );

    try {
      const snapshot = await getDocs(q);
      const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTodayLogs(logs.sort((a, b) => a.timestamp.toDate() - b.timestamp.toDate()));
      updateStatus(logs);
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
  };

  const updateStatus = (logs) => {
    if (logs.length === 0) {
      setStatus('idle');
    } else {
      const lastLog = logs[logs.length - 1];
      const newStatus = lastLog.type;
      
      if (newStatus === 'time_in') {
        setStatus('working');
      } else if (newStatus === 'time_out') {
        setStatus('offline');
      } else if (newStatus === 'break_out') {
        setStatus('on_break');
      } else if (newStatus === 'break_in') {
        setStatus('working');
      }
    }
  };

  const addLog = async (type) => {
    if (!user || !selectedUser) return;
    
    setLoading(true);
    try {
      await addDoc(collection(db, 'dtr'), {
        userId: user.uid,
        userName: selectedUser.name,
        type,
        timestamp: Timestamp.now(),
        userEmail: user.email,
      });
      await fetchTodayLogs();
    } catch (error) {
      alert('Error recording time: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getButtonClass = (buttonType) => {
    return buttonType === status ? 'active' : '';
  };

  return (
    <div className="time-tracking">
      <div className="time-card">
        <h2>Current Time</h2>
        <div className="digital-clock">
          {currentTime.toLocaleTimeString()}
        </div>
        <p className="date">{currentTime.toLocaleDateString()}</p>
      </div>

      <div className="status-card">
        <h2>Status</h2>
        <div className={`status-badge ${status}`}>
          {status.replace('_', ' ').toUpperCase()}
        </div>
      </div>

      <div className="controls-card">
        <h2>Actions</h2>
        <div className="button-grid">
          <button 
            className={`action-btn time-in ${getButtonClass('working')} ${loading ? 'disabled' : ''}`}
            onClick={() => addLog('time_in')}
            disabled={loading || status === 'working'}
          >
            ⏰ Time In
          </button>
          <button 
            className={`action-btn break-out ${getButtonClass('on_break')} ${loading ? 'disabled' : ''}`}
            onClick={() => addLog('break_out')}
            disabled={loading}
          >
            ☕ Break Out
          </button>
          <button 
            className={`action-btn break-in ${getButtonClass('working')} ${loading ? 'disabled' : ''}`}
            onClick={() => addLog('break_in')}
            disabled={loading}
          >
            🏃 Break In
          </button>
          <button 
            className={`action-btn time-out ${getButtonClass('offline')} ${loading ? 'disabled' : ''}`}
            onClick={() => addLog('time_out')}
            disabled={loading || status !== 'working'}
          >
            👋 Time Out
          </button>
        </div>
      </div>

      <div className="logs-card">
        <h2>Today's Logs</h2>
        <div className="logs-list">
          {todayLogs.length === 0 ? (
            <p className="no-logs">No logs yet</p>
          ) : (
            todayLogs.map(log => (
              <div key={log.id} className="log-entry">
                <span className={`log-type ${log.type}`}>
                  {log.type.replace('_', ' ').toUpperCase()}
                </span>
                <span className="log-time">
                  {log.timestamp.toDate().toLocaleTimeString()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TimeTracking;
