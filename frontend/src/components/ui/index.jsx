import { motion } from 'framer-motion'

export const PageWrapper = ({ children, className }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.3, ease: 'easeOut' }}
    className={className}
  >
    {children}
  </motion.div>
)

export const Card = ({ children, className = '', delay = 0 }) => {
  const hasOverflow = className.includes('overflow-')
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-2xl ${hasOverflow ? '' : 'overflow-hidden'} ${className}`}
    >
      {children}
    </motion.div>
  )
}

export const Button = ({ children, onClick, className, variant = 'primary', disabled = false, type = 'button' }) => {
  const variants = {
    primary: 'bg-emerald-500 hover:bg-emerald-600 text-zinc-950',
    secondary: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700',
    outline: 'bg-transparent border border-zinc-700 hover:bg-zinc-800 text-zinc-300',
    ghost: 'bg-transparent hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-100',
    danger: 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/20'
  }

  return (
    <motion.button
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
    >
      {children}
    </motion.button>
  )
}

export const Input = ({ placeholder, value, onChange, type = 'text', className, icon: Icon }) => (
  <div className="relative group">
    {Icon && (
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-emerald-500 transition-colors">
        <Icon size={18} />
      </div>
    )}
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full bg-zinc-900/50 border border-zinc-800 rounded-xl py-2.5 ${Icon ? 'pl-10' : 'px-4'} pr-4 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all ${className}`}
    />
  </div>
)
