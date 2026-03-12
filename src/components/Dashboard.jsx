import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import UserSelection from './UserSelection';
import Records from './Records';
import TimeTracking from './TimeTracking';
import EmployeeList from './EmployeeList';
import DTRReport from './DTRReport';
import './Dashboard.css';

const Dashboard = ({ initialSelectedUser, onLogout }) => {
  const [activeTab, setActiveTab] = useState('records');
  const [selectedUser, setSelectedUser] = useState(initialSelectedUser || null);
  const { user, userData, logout } = useAuth();

  const handleLogout = async () => {
    setSelectedUser(null);
    if (onLogout) {
      onLogout();
    } else {
      await logout();
    }
  };

  // Show user selection if no user is selected yet
  if (!selectedUser) {
    return <UserSelection onSelectUser={setSelectedUser} />;
  }

  // Show dashboard with records tab
  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Daily Time Record System</h1>
          <p>Selected: {selectedUser.name}</p>
        </div>
        <div className="header-right">
          <span className="current-user-badge">{selectedUser.name}</span>
          {!selectedUser?.isAdmin && (
            <button onClick={() => setSelectedUser(null)} className="back-to-selection-btn">
              Change User
            </button>
          )}
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button 
          className={`nav-btn ${activeTab === 'records' ? 'active' : ''}`}
          onClick={() => setActiveTab('records')}
        >
          Records
        </button>
        {!selectedUser?.isAdmin && (
          <button 
            className={`nav-btn ${activeTab === 'tracking' ? 'active' : ''}`}
            onClick={() => setActiveTab('tracking')}
          >
            Time Tracking
          </button>
        )}
        {userData?.role === 'admin' && (
          <>
            <button 
              className={`nav-btn ${activeTab === 'employees' ? 'active' : ''}`}
              onClick={() => setActiveTab('employees')}
            >
              Employee List
            </button>
            <button 
              className={`nav-btn ${activeTab === 'report' ? 'active' : ''}`}
              onClick={() => setActiveTab('report')}
            >
              DTR Report
            </button>
          </>
        )}
      </nav>

      <div className="dashboard-content">
        {activeTab === 'records' && <Records selectedUser={selectedUser} />}
        {activeTab === 'tracking' && <TimeTracking selectedUser={selectedUser} />}
        {activeTab === 'employees' && <EmployeeList />}
        {activeTab === 'report' && <DTRReport />}
      </div>
    </div>
  );

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Daily Time Record System</h1>
          <p>Welcome, {userData?.name}</p>
        </div>
        <div className="header-right">
          <span className="role-badge">{userData?.role}</span>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button 
          className={`nav-btn ${activeTab === 'tracking' ? 'active' : ''}`}
          onClick={() => setActiveTab('tracking')}
        >
          Time Tracking
        </button>
        {userData?.role === 'admin' && (
          <>
            <button 
              className={`nav-btn ${activeTab === 'employees' ? 'active' : ''}`}
              onClick={() => setActiveTab('employees')}
            >
              Employee List
            </button>
            <button 
              className={`nav-btn ${activeTab === 'report' ? 'active' : ''}`}
              onClick={() => setActiveTab('report')}
            >
              DTR Report
            </button>
          </>
        )}
      </nav>

      <div className="dashboard-content">
        {activeTab === 'tracking' && <TimeTracking />}
        {activeTab === 'employees' && <EmployeeList />}
        {activeTab === 'report' && <DTRReport />}
      </div>
    </div>
  );
};

export default Dashboard;
