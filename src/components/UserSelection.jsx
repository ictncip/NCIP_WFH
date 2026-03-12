import { useState } from 'react';
import './UserSelection.css';

const UserSelection = ({ onSelectUser }) => {
  const [selectedUser, setSelectedUser] = useState(null);

  const users = [
    { id: 1, name: 'Reyven Nichole Bay-an' },
    { id: 2, name: 'test1' },
    { id: 3, name: 'test2' },
    { id: 4, name: 'ADMIN - All Logs', email: 'ncip.wfh@dtr.admin', isAdmin: true }
  ];

  const handleSelect = (user) => {
    setSelectedUser(user.id);
  };

  const handleConfirm = () => {
    if (selectedUser) {
      const user = users.find(u => u.id === selectedUser);
      onSelectUser(user);
    }
  };

  return (
    <div className="user-selection-container">
      <div className="user-selection-card">
        <h1>Select Your Name</h1>
        <p className="subtitle">Choose your account to access your time logs</p>

        <div className="users-grid">
          {users.map(user => (
            <button
              key={user.id}
              className={`user-card ${selectedUser === user.id ? 'selected' : ''}`}
              onClick={() => handleSelect(user)}
            >
              <div className="user-avatar">👤</div>
              <div className="user-name">{user.name}</div>
            </button>
          ))}
        </div>

        <button
          className="confirm-btn"
          onClick={handleConfirm}
          disabled={!selectedUser}
        >
          Continue to Time Logs
        </button>
      </div>
    </div>
  );
};

export default UserSelection;
