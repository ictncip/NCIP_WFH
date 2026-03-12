import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import UserSelection from './components/UserSelection'
import './App.css'

function AppContent() {
  const { user, loading } = useAuth()
  const [isAuthChecking, setIsAuthChecking] = useState(true)
  const [selectedUser, setSelectedUser] = useState(null)
  const [showLogin, setShowLogin] = useState(false)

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

  // If showing login, display login page
  if (showLogin) {
    return <Login onLoginSuccess={() => setShowLogin(false)} />
  }

  // If admin is selected, show dashboard directly without authentication
  if (selectedUser?.isAdmin) {
    return <Dashboard initialSelectedUser={selectedUser} onLogout={() => {
      setSelectedUser(null)
      setShowLogin(true)
    }} />
  }

  // If regular user is selected, require authentication
  if (selectedUser && !selectedUser.isAdmin) {
    return user ? <Dashboard initialSelectedUser={selectedUser} onLogout={() => {
      setSelectedUser(null)
      setShowLogin(true)
    }} /> : <Login onLoginSuccess={() => {}} />
  }

  // Show user selection first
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
