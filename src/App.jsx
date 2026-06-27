import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import Home from './pages/Home'
import Agenda from './pages/Agenda'
import AddDiada from './pages/AddDiada'
import DiadaDetail from './pages/DiadaDetail'
import Login from './pages/Login'
import Profile from './pages/Profile'
import { AuthProvider } from './context/AuthContext'

function Layout() {
  const { pathname } = useLocation()
  const ambNav = pathname !== '/login'

  return (
    <div className="app-shell">
      <div className="app-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/agenda" element={<Agenda />} />
          <Route path="/agenda/nova" element={<AddDiada />} />
          <Route path="/diada/:id" element={<DiadaDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/perfil" element={<Profile />} />
        </Routes>
      </div>
      {ambNav && <BottomNav />}
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </AuthProvider>
  )
}
