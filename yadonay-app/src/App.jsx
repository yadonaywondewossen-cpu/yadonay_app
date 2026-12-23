import { useState, useCallback } from 'react'
import './Portfolio.css'

import AuthDialog from './components/AuthDialog.jsx'
import PortfolioPage from './pages/PortfolioPage.jsx'

function App() {
  const [authMode, setAuthMode] = useState(null)

  const openSignIn = useCallback(() => {
    setAuthMode('signin')
  }, [])

  const openRegister = useCallback(() => {
    setAuthMode('register')
  }, [])

  const closeAuth = useCallback(() => {
    setAuthMode(null)
  }, [])

  const changeAuthMode = useCallback((mode) => {
    setAuthMode(mode)
  }, [])

  return (
    <div className="app">
      <PortfolioPage
        onSignIn={openSignIn}
        onRegister={openRegister}
      />

      {authMode !== null && (
        <AuthDialog
          mode={authMode}
          onClose={closeAuth}
          onModeChange={changeAuthMode}
        />
      )}
    </div>
  )
}

export default App
