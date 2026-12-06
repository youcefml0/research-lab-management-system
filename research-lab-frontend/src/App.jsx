import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Teams from "./pages/Teams";
import TeamDetail from "./pages/TeamDetail";
import Publications from "./pages/Publications";
import CreateTeam from "./pages/CreateTeam";
import CreatePublication from "./pages/CreatePublication";
import News from "./pages/News";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ResearcherDashboard from "./pages/ResearcherDashboard";
import Search from "./pages/Search";
import { useAuth } from "./contexts/AuthContext";
import "react-toastify/dist/ReactToastify.css";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />;

  return children;
};

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/teams" element={<Teams />} />
      <Route path="/team/:id" element={<TeamDetail />} />
      <Route path="/publications" element={<Publications />} />
      <Route path="/news" element={<News />} />
      <Route path="/login" element={<Login />} />

      {/* Protected Routes */}
      <Route path="/create-team" element={<ProtectedRoute allowedRoles={['Admin']}><CreateTeam /></ProtectedRoute>} />
      <Route path="/create-publication" element={<ProtectedRoute allowedRoles={['Admin', 'Professor', 'Doctor', 'PhD Student']}><CreatePublication /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['Admin']}><Dashboard /></ProtectedRoute>} />
      <Route path="/researcher-dashboard" element={<ProtectedRoute allowedRoles={['Professor', 'Doctor', 'PhD Student']}><ResearcherDashboard /></ProtectedRoute>} />
      <Route path="/search" element={<Search />} />
    </Routes>
  );
}
