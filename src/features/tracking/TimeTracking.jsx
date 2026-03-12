import { useState, useEffect, useRef } from 'react';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
import './TimeTracking.css';

const TimeTracking = ({ selectedUser }) => {
  const { user } = useAuth();
  const [status, setStatus] = useState('idle');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [todayLogs, setTodayLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [pendingType, setPendingType] = useState('');
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    fetchTodayLogs();
  }, [selectedUser]);

  const fetchTodayLogs = async () => {
    if (!selectedUser) return;
    const dateKey = getDateKey(new Date());
    const docRef = doc(db, 'dtr', `${selectedUser.id}_${dateKey}`);

    try {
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

  const addLog = async (type, photoUrl = '') => {
    if (!user || !selectedUser) return;
    
    setLoading(true);
    try {
      const dateKey = getDateKey(new Date());
      const docRef = doc(db, 'dtr', `${selectedUser.id}_${dateKey}`);
      const update = {
        userId: selectedUser.id,
        userName: selectedUser.name,
        userEmail: user.email,
        dateKey
      };
      if (type === 'time_in') {
        update.timeIn = Timestamp.now();
        if (photoUrl) update.timeInPhoto = photoUrl;
      }
      if (type === 'break_out') {
        update.breakOut = Timestamp.now();
        if (photoUrl) update.breakOutPhoto = photoUrl;
      }
      if (type === 'break_in') {
        update.breakIn = Timestamp.now();
        if (photoUrl) update.breakInPhoto = photoUrl;
      }
      if (type === 'time_out') {
        update.timeOut = Timestamp.now();
        if (photoUrl) update.timeOutPhoto = photoUrl;
      }

      await setDoc(docRef, update, { merge: true });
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

  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraOpen(true);
    } catch (err) {
      setCameraError(err.message || 'Camera permission denied.');
      setCameraOpen(false);
      setPendingType('');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setPhotoDataUrl(dataUrl);
    if (pendingType) {
      const typeToLog = pendingType;
      setPendingType('');
      stopCamera();
      addLog(typeToLog, dataUrl);
    }
  };

  const handleCameraFor = async (type) => {
    setPhotoDataUrl('');
    setPendingType(type);
    await startCamera();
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
            onClick={() => handleCameraFor('time_in')}
            disabled={loading || status === 'working'}
          >
            ⏰ Time In
          </button>
          <button 
            className={`action-btn break-out ${getButtonClass('on_break')} ${loading ? 'disabled' : ''}`}
            onClick={() => handleCameraFor('break_out')}
            disabled={loading}
          >
            ☕ Break Out
          </button>
          <button 
            className={`action-btn break-in ${getButtonClass('working')} ${loading ? 'disabled' : ''}`}
            onClick={() => handleCameraFor('break_in')}
            disabled={loading}
          >
            🏃 Break In
          </button>
          <button 
            className={`action-btn time-out ${getButtonClass('offline')} ${loading ? 'disabled' : ''}`}
            onClick={() => handleCameraFor('time_out')}
            disabled={loading || status !== 'working'}
          >
            👋 Time Out
          </button>
        </div>
      </div>

      {cameraOpen && (
      <div className="camera-card">
        <h2>Face Photo</h2>
        {cameraError && <p className="camera-error">{cameraError}</p>}
        <div className="camera-controls">
          <button className="camera-btn" onClick={capturePhoto}>
            Take Photo
          </button>
          <button className="camera-btn secondary" onClick={() => {
            setPendingType('');
            stopCamera();
          }}>
            Cancel
          </button>
        </div>
        <div className="camera-preview">
          <video ref={videoRef} playsInline muted className="camera-video" />
        </div>
        <canvas ref={canvasRef} className="camera-canvas" />
        {photoDataUrl && (
          <div className="photo-preview">
            <img src={photoDataUrl} alt="Captured face" />
          </div>
        )}
      </div>
      )}

      <div className="logs-card">
        <h2>Today's Logs</h2>
        <div className="logs-list">
          {todayLogs.length === 0 ? (
            <p className="no-logs">No logs yet</p>
          ) : (
            todayLogs.map(log => (
              <div key={log.type} className="log-entry">
                <span className={`log-type ${log.type}`}>
                  {log.type.replace('_', ' ').toUpperCase()}
                </span>
                <span className="log-time">
                  {toDateValue(log.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))
          )}
        </div>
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

export default TimeTracking;
