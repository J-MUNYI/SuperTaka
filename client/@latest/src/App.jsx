import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import { useAuth } from './context/AuthContext'
import MarketplacePage from './pages/MarketplacePage'
import MyListingsPage from './pages/MyListingsPage'
import ImpactPage from './pages/ImpactPage'
import InsightsPage from './pages/InsightsPage'
import PostWastePage from './pages/PostWastePage'
import LoginPage from './pages/LoginPage'
import './App.css'

export default function App() {
  const { isReady, user } = useAuth()

  if (!isReady) {
    return <div className="min-h-screen bg-brand-dark" />
  }

  return (
    <div className="min-h-screen bg-brand-foam text-brand-darkest flex flex-col">
      {user && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/marketplace" replace /> : <LoginPage />} />
          <Route path="/" element={user ? <Navigate to="/marketplace" replace /> : <Navigate to="/login" replace />} />
          <Route path="/marketplace" element={<ProtectedRoute><MarketplacePage /></ProtectedRoute>} />
          <Route path="/my-listings" element={<ProtectedRoute><MyListingsPage /></ProtectedRoute>} />
          <Route path="/impact" element={<ProtectedRoute><ImpactPage /></ProtectedRoute>} />
          <Route path="/insights" element={<ProtectedRoute><InsightsPage /></ProtectedRoute>} />
          <Route path="/post" element={<ProtectedRoute><PostWastePage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to={user ? '/marketplace' : '/login'} replace />} />
        </Routes>
      </main>
      {user && <Footer />}
    </div>
  )
}

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}
