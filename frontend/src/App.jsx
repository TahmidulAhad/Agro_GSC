import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import useStore from './store/useStore'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import FarmerDashboard from './pages/FarmerDashboard'
import ExpertDashboard from './pages/ExpertDashboard'
import DiseaseDetect from './pages/DiseaseDetect'
import Diseases from './pages/Diseases'
import MarketPrices from './pages/MarketPrices'
import History from './pages/History'
import About from './pages/About'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'
import Chat from './pages/Chat'
import NotificationManager from './components/NotificationManager'

function PrivateRoute({ children, role }) {
  const { user } = useStore()
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to="/dashboard" replace />
  return children
}

export default function App() {
  const { user } = useStore()
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <NotificationManager />
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
            <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
            <Route path="/market" element={<MarketPrices />} />
            <Route path="/about" element={<About />} />
            <Route path="/diseases" element={<Diseases />} />
            <Route path="/dashboard" element={<PrivateRoute><FarmerDashboard /></PrivateRoute>} />
            <Route path="/detect" element={<PrivateRoute><DiseaseDetect /></PrivateRoute>} />
            <Route path="/history" element={<PrivateRoute><History /></PrivateRoute>} />
            <Route path="/chat/:requestId" element={<PrivateRoute><Chat /></PrivateRoute>} />
            <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
            <Route path="/expert" element={<PrivateRoute role="expert"><ExpertDashboard /></PrivateRoute>} />
            <Route path="/admin" element={<PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
