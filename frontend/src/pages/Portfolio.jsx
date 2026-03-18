import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchPortfolio, createPortfolio } from '../api/stocks.js'
import { motion } from 'framer-motion'
import { 
  Plus, 
  Wallet, 
  TrendingUp, 
  PieChart, 
  ArrowUpRight, 
  ChevronRight,
  PlusCircle,
  Briefcase,
  Search,
  LayoutGrid,
  List
} from 'lucide-react'
import { Button, Input, PageWrapper, Card } from '../components/ui'

export default function Portfolio() {
  const [items, setItems] = useState([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [viewMode, setViewMode] = useState('grid')

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchPortfolio()
      setItems(data)
    } catch (e) {
      setError('Failed to load portfolios')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function onCreate(e) {
    e.preventDefault()
    if (!name) return
    try {
      await createPortfolio({ name, description })
      setName('')
      setDescription('')
      load()
    } catch {
      setError('Failed to create portfolio')
    }
  }

  const totalValue = items.reduce((acc, p) => acc + (parseFloat(p.total_value) || 0), 0)

  return (
    <PageWrapper className="container mx-auto px-6 py-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-bold text-zinc-100 tracking-tight">Portfolio Center</h1>
          <p className="text-zinc-500 mt-2 text-lg">Track and manage your diverse investment strategies</p>
        </div>

      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Card className="p-6 border-l-4 border-l-emerald-500">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-500">
              <Wallet size={24} />
            </div>
            <span className="flex items-center gap-1 text-emerald-500 text-sm font-medium">
              <ArrowUpRight size={16} />
              +12.5%
            </span>
          </div>
          <div className="text-zinc-500 text-sm font-medium mb-1">Total Net Worth</div>
          <div className="text-3xl font-bold text-zinc-100">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
        </Card>

        <Card className="p-6 border-l-4 border-l-cyan-500">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 bg-cyan-500/10 rounded-xl text-cyan-500">
              <Briefcase size={24} />
            </div>
          </div>
          <div className="text-zinc-500 text-sm font-medium mb-1">Active Portfolios</div>
          <div className="text-3xl font-bold text-zinc-100">{items.length}</div>
        </Card>

        <Card className="p-6 border-l-4 border-l-purple-500">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 bg-purple-500/10 rounded-xl text-purple-500">
              <PieChart size={24} />
            </div>
          </div>
          <div className="text-zinc-500 text-sm font-medium mb-1">Diversification</div>
          <div className="text-3xl font-bold text-zinc-100">{items.length === 0 ? '0%' : '82%'}</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Left: Create Portfolio Form */}
        <div className="xl:col-span-1">
          <Card className="p-6 sticky top-24">
            <h2 className="text-xl font-bold text-zinc-100 mb-6 flex items-center gap-2">
              <PlusCircle className="text-emerald-500" size={20} />
              Quick Create
            </h2>
            <form onSubmit={onCreate} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-400">Portfolio Name</label>
                <Input
                  placeholder="e.g. Long Term Growth"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-400">Description</label>
                <textarea
                  className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all min-h-[100px]"
                  placeholder="What's the goal of this portfolio?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full py-3 flex items-center justify-center gap-2">
                <Plus size={18} />
                Create Portfolio
              </Button>
            </form>
            {error && <div className="mt-4 text-rose-500 text-sm flex items-center gap-2 bg-rose-500/10 p-3 rounded-xl border border-rose-500/20">
              <AlertCircle size={16} />
              {error}
            </div>}
          </Card>
        </div>

        {/* Right: Portfolio List */}
        <div className="xl:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-zinc-100">Your Holdings</h2>
            <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-1">
              <button 
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-zinc-800 text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                <LayoutGrid size={18} />
              </button>
              <button 
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-zinc-800 text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                <List size={18} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-48 bg-zinc-900/50 border border-zinc-800 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <Card className="p-12 text-center border-dashed border-2">
              <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-4 text-zinc-600">
                <Briefcase size={32} />
              </div>
              <h3 className="text-xl font-semibold text-zinc-200 mb-2">No portfolios found</h3>
              <p className="text-zinc-500 mb-6">Start your investment journey by creating your first portfolio.</p>
              <Button onClick={() => document.querySelector('input')?.focus()}>Create First Portfolio</Button>
            </Card>
          ) : (
            <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 gap-4" : "space-y-4"}>
              {items.map((p, idx) => (
                <Card key={p.id} delay={idx * 0.05} className="group cursor-pointer">
                  <Link to={`/portfolio/${p.id}`} className="block p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="font-bold text-xl text-zinc-100 group-hover:text-emerald-400 transition-colors">{p.name}</div>
                      <div className="p-2 rounded-lg bg-zinc-800 text-zinc-500 group-hover:bg-emerald-500/10 group-hover:text-emerald-500 transition-all">
                        <ChevronRight size={20} />
                      </div>
                    </div>
                    <p className="text-sm text-zinc-500 line-clamp-2 mb-6 min-h-[2.5rem]">{p.description || 'No description provided'}</p>
                    <div className="flex items-end justify-between border-t border-zinc-800/50 pt-4 mt-auto">
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">Total Value</div>
                        <div className="text-lg font-bold text-zinc-200">${parseFloat(p.total_value || 0).toLocaleString()}</div>
                      </div>
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-bold">
                        <TrendingUp size={12} />
                        Active
                      </div>
                    </div>
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  )
}
