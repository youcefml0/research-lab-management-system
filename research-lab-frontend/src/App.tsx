import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Teams from './pages/Teams'
import TeamDetail from './pages/TeamDetail'
import Publications from './pages/Publications'
import News from './pages/News'
import CreateTeam from './pages/CreateTeam'
import CreatePublication from './pages/CreatePublication'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ResearcherDashboard from './pages/ResearcherDashboard'
import { useAuth } from './contexts/AuthContext'

function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900 dark:border-sky-400"></div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Navbar Component */}
      <Navbar />

      {/* Main Content */}
      <main className="flex-grow pt-20">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/team/:id" element={<TeamDetail />} />
          <Route path="/publications" element={<Publications />} />
          <Route path="/news" element={<News />} />
          <Route path="/create-team" element={<CreateTeam />} />
          <Route path="/create-publication" element={<CreatePublication />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={user?.role === "admin" ? <Dashboard /> : <Navigate to="/home" replace />} />
          <Route path="/researcher-dashboard" element={user?.role === "researcher" ? <ResearcherDashboard /> : <Navigate to="/home" replace />} />
        </Routes>
      </main>

      {/* Footer Component */}
      <Footer />
    </div>
  )
}

export default App
