import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './features/auth/Login'
import Dashboard from './features/dashboard/Dashboard'
import UserSelection from './features/users/UserSelection'
import './App.css'

const ADMIN_EMAILS = ['ncip.wfh@dtr.admin']

function AppContent() {
  const { user, userData, loading, logout } = useAuth()
  const [isAuthChecking, setIsAuthChecking] = useState(true)
  const [selectedUser, setSelectedUser] = useState(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, () => {
      setIsAuthChecking(false)
    })
    return unsubscribe
  }, [])

  if (loading || isAuthChecking) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    )
  }

  const handleLogout = async () => {
    setSelectedUser(null)
    await logout()
  }

  // Always show login first
  if (!user) {
    return <Login onLoginSuccess={() => {}} />
  }

  const isAdmin =
    userData?.role === 'admin' ||
    (user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase()))

  // Admin login shows all users' DTR immediately
  if (isAdmin) {
    return (
      <Dashboard
        initialSelectedUser={{
          id: 'admin',
          name: userData?.name || user?.email || 'Admin',
          isAdmin: true
        }}
        onLogout={handleLogout}
      />
    )
  }

  // Regular user must select their name
  if (selectedUser) {
    return <Dashboard initialSelectedUser={selectedUser} onLogout={handleLogout} />
  }

  return <UserSelection onSelectUser={setSelectedUser} />
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
