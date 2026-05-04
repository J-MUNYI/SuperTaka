import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import MarketplacePage from './pages/MarketplacePage'
import MyListingsPage from './pages/MyListingsPage'
import ImpactPage from './pages/ImpactPage'
import InsightsPage from './pages/InsightsPage'
import PostWastePage from './pages/PostWastePage'
import LoginPage from './pages/LoginPage'
import './App.css'

export default function App() {
  return (
    <div className="min-h-screen bg-brand-foam text-brand-darkest flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Navigate to="/marketplace" replace />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route path="/my-listings" element={<MyListingsPage />} />
          <Route path="/impact" element={<ImpactPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/post" element={<PostWastePage />} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
