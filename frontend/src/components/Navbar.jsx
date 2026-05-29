import { Link, useNavigate, useLocation } from 'react-router-dom'
import useStore from '../store/useStore'

export default function Navbar() {
  const { user, logout, lang, toggleLang } = useStore()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => { logout(); navigate('/') }

  const navLink = (to, label) => (
    <Link to={to} className={`text-sm font-medium transition-colors ${location.pathname === to ? 'text-primary-700' : 'text-gray-600 hover:text-primary-700'}`}>{label}</Link>
  )

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="text-3xl">🌱</span>
          <div>
            <span className="font-black text-primary-800 text-lg leading-none tracking-wider">AGRO-GSC</span>
            <p className="text-[10px] text-primary-600 font-bold leading-none tracking-wide uppercase">AI Agro-Tech Platform</p>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {navLink('/', lang === 'en' ? 'Home' : 'হোম')}
          {navLink('/diseases', lang === 'en' ? 'Disease Library' : 'রোগ তথ্যকোষ')}
          {navLink('/market', lang === 'en' ? 'Market Prices' : 'বাজার মূল্য')}
          {navLink('/about', lang === 'en' ? 'About' : 'সম্পর্কে')}
          {user && user.role !== 'admin' && navLink(user.role === 'expert' ? '/expert' : '/dashboard', lang === 'en' ? 'Dashboard' : 'ড্যাশবোর্ড')}
          {user && user.role === 'admin' && navLink('/admin', lang === 'en' ? 'Admin Dashboard' : 'অ্যাডমিন ড্যাশবোর্ড')}
        </div>

        <div className="flex items-center gap-3">
          <button onClick={toggleLang} className="text-xs font-bold border border-primary-200 text-primary-700 px-3 py-1.5 rounded-lg hover:bg-primary-50 transition">
            {lang === 'en' ? '🇧🇩 বাংলা' : '🇬🇧 English'}
          </button>
          {user ? (
            <div className="flex items-center gap-3">
              <Link to="/profile" className="text-right hidden sm:block hover:bg-gray-50 px-2 py-1 rounded-md transition cursor-pointer">
                <p className="text-xs font-semibold text-gray-800 hover:text-primary-700 transition">{user.name}</p>
                <p className="text-[10px] text-primary-600 capitalize">{user.role}</p>
              </Link>
              <button onClick={handleLogout} className="btn-secondary text-sm px-3 py-2">
                {lang === 'en' ? 'Logout' : 'বের হন'}
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-primary text-sm">
              {lang === 'en' ? 'Sign In' : 'প্রবেশ করুন'}
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
