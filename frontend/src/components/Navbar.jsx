import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  LayoutDashboard, 
  TrendingUp, 
  LineChart, 
  Layers, 
  Boxes, 
  LogOut, 
  User,
  Menu,
  X,
  TrendingDown
} from 'lucide-react'
import { useState, useEffect } from 'react'

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const navItems = [
    { to: '/portfolio', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/stocks', label: 'Stocks', icon: TrendingUp },
    { to: '/time-series-forecast', label: 'Forecast', icon: LineChart },
    { to: '/metals', label: 'Metals', icon: Layers },
    { to: '/nifty-clusters', label: 'Clusters', icon: Boxes },
  ]

  const navItemClass = ({ isActive }) =>
    `relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
      isActive
        ? 'text-emerald-400 bg-emerald-400/10'
        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50'
    }`

  return (
    <header 
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled 
          ? 'bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800/50 py-3' 
          : 'bg-transparent py-5'
      }`}
    >
      <div className="container mx-auto px-6 flex items-center justify-between">
        <Link 
          to="/" 
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-300">
            <TrendingUp className="text-zinc-950" size={24} strokeWidth={2.5} />
          </div>
          <span className="text-xl font-bold tracking-tight text-zinc-100 group-hover:text-emerald-400 transition-colors">
            Stock<span className="text-emerald-500">AI</span>
          </span>
        </Link>

        {isAuthenticated ? (
          <>
            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1.5 bg-zinc-900/40 p-1.5 rounded-2xl border border-zinc-800/50 backdrop-blur-sm">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} className={navItemClass}>
                  <item.icon size={18} />
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="hidden lg:flex items-center gap-4">
              <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-zinc-900/50 border border-zinc-800">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center">
                  <User size={16} className="text-emerald-500" />
                </div>
                <span className="text-sm font-medium text-zinc-300">{user?.username}</span>
              </div>
              <button
                onClick={handleLogout}
                className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500/20 transition-all duration-300"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>

            {/* Mobile Menu Toggle */}
            <button 
              className="lg:hidden p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-100"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </>
        ) : (
          <nav className="flex items-center gap-3">
            <NavLink 
              to="/login" 
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              Sign In
            </NavLink>
            <NavLink 
              to="/register" 
              className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500 text-zinc-950 hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20"
            >
              Get Started
            </NavLink>
          </nav>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && isAuthenticated && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-zinc-800 bg-zinc-950 overflow-hidden"
          >
            <div className="container mx-auto px-6 py-6 flex flex-col gap-2">
              {navItems.map((item) => (
                <NavLink 
                  key={item.to} 
                  to={item.to} 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) => 
                    `flex items-center gap-3 p-4 rounded-xl text-base font-medium transition-all ${
                      isActive ? 'bg-emerald-500/10 text-emerald-400' : 'text-zinc-400 hover:bg-zinc-900'
                    }`
                  }
                >
                  <item.icon size={20} />
                  {item.label}
                </NavLink>
              ))}
              <div className="h-px bg-zinc-800 my-2" />
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 p-4 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-all font-medium"
              >
                <LogOut size={20} />
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
