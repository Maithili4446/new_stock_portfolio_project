import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  addStockToPortfolio,
  fetchHistoricalBySymbol,
  fetchLiveStockBySymbol,
  fetchPortfolioById,
  fetchPortfolioLinearRegression,
  fetchPortfolioLogisticRegression,
  removeStockFromPortfolio,
  searchLiveStocks
} from '../api/stocks.js'
import { 
  ArrowLeft, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Trash2, 
  Search, 
  BrainCircuit, 
  BarChart3, 
  Info,
  Loader2,
  RefreshCw,
  ExternalLink,
  PlusCircle,
  PieChart
} from 'lucide-react'
import { Button, Input, PageWrapper, Card } from '../components/ui'

function PeRatioGraph({ points }) {
  if (!points.length) return (
    <div className="h-64 flex flex-col items-center justify-center text-zinc-500 bg-zinc-950/50 rounded-2xl border border-zinc-800 border-dashed">
      <BarChart3 size={32} className="mb-2 opacity-20" />
      <p className="text-sm">No P/E data available for this portfolio</p>
    </div>
  )
  
  const width = 1000
  const height = 400
  const padding = 40
  const values = points.map((p) => p.pe)
  const max = Math.max(...values, 1)
  const chartHeight = height - padding * 2
  const innerWidth = width - padding * 2
  const step = innerWidth / points.length
  const barWidth = Math.min(60, step * 0.6)

  return (
    <div className="relative w-full overflow-hidden">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
        <defs>
          <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        
        {/* Grid Lines */}
        {[0, 1, 2, 3, 4].map((i) => {
          const y = padding + (chartHeight / 4) * i
          return (
            <line 
              key={i} 
              x1={padding} 
              y1={y} 
              x2={width - padding} 
              y2={y} 
              stroke="#27272a" 
              strokeDasharray="4 4" 
            />
          )
        })}

        {points.map((p, i) => {
          const barHeight = (p.pe / max) * chartHeight
          const x = padding + i * step + (step - barWidth) / 2
          const y = height - padding - barHeight
          return (
            <g key={p.label} className="group cursor-help">
              <motion.rect 
                initial={{ height: 0, y: height - padding }}
                animate={{ height: barHeight, y: y }}
                transition={{ duration: 0.8, delay: i * 0.1 }}
                x={x} 
                width={barWidth} 
                fill="url(#barGradient)" 
                rx="4" 
                className="hover:fill-emerald-400 transition-colors"
              />
              <text 
                x={x + barWidth / 2} 
                y={y - 10} 
                textAnchor="middle" 
                fontSize="12" 
                fill="#10b981" 
                fontWeight="600"
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                {p.pe.toFixed(1)}
              </text>
              <text 
                x={x + barWidth / 2} 
                y={height - 15} 
                textAnchor="middle" 
                fontSize="10" 
                fill="#71717a"
              >
                {p.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export default function PortfolioDetail() {
  const { id } = useParams()
  const [portfolio, setPortfolio] = useState(null)
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [message, setMessage] = useState({ text: '', type: '' })
  const [metricsMap, setMetricsMap] = useState({})
  const [lrData, setLrData] = useState(null)
  const [lrLoading, setLrLoading] = useState(false)
  const [logData, setLogData] = useState(null)
  const [logLoading, setLogLoading] = useState(false)
  const [loading, setLoading] = useState(true)

  async function loadPortfolio() {
    try {
      const data = await fetchPortfolioById(id)
      setPortfolio(data)
    } catch {
      setMessage({ text: 'Failed to load portfolio', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPortfolio()
  }, [id])

  async function loadLR() {
    setLrLoading(true)
    try {
      const data = await fetchPortfolioLinearRegression(id)
      setLrData(data)
    } catch {
      setLrData({ predictions: [], skipped: [] })
    } finally {
      setLrLoading(false)
    }
  }

  async function loadLog() {
    setLogLoading(true)
    try {
      const data = await fetchPortfolioLogisticRegression(id)
      setLogData(data)
    } catch {
      setLogData({ predictions: [], skipped: [] })
    } finally {
      setLogLoading(false)
    }
  }

  useEffect(() => {
    if (id) {
      loadLR()
      loadLog()
    }
  }, [id])

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!query.trim()) {
        setSuggestions([])
        return
      }
      try {
        const data = await searchLiveStocks(query, 5)
        console.log('Search results for', query, ':', data)
        setSuggestions(data || [])
      } catch (err) {
        console.error('Search failed:', err)
        setSuggestions([])
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  async function onRemove(symbol) {
    try {
      await removeStockFromPortfolio(id, symbol)
      setMessage({ text: `Removed ${symbol}`, type: 'success' })
      loadPortfolio()
    } catch {
      setMessage({ text: 'Failed to remove stock', type: 'error' })
    }
  }

  async function onAdd(symbol) {
    try {
      await addStockToPortfolio(id, symbol, 1, 0, new Date().toISOString().slice(0, 10))
      setQuery('')
      setMessage({ text: `Added ${symbol}`, type: 'success' })
      loadPortfolio()
    } catch {
      setMessage({ text: 'Failed to add stock', type: 'error' })
    }
  }

  const pePoints = useMemo(() => {
    if (!portfolio?.stocks?.length) return []
    return portfolio.stocks
      .filter((s) => s.pe_ratio !== null)
      .map((s) => ({ label: s.symbol, pe: Number(s.pe_ratio) }))
  }, [portfolio])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="animate-spin text-emerald-500" size={48} />
    </div>
  )

  return (
    <PageWrapper className="container mx-auto px-6 py-8">
      {/* Back & Title */}
      <div className="flex items-center gap-4 mb-8">
        <Link to="/portfolio">
          <Button variant="ghost" className="p-2 h-10 w-10 flex items-center justify-center">
            <ArrowLeft size={20} />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-zinc-100">{portfolio?.name}</h1>
          <p className="text-zinc-500">{portfolio?.description || 'No description'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Left: Stats & Charts */}
        <div className="xl:col-span-8 space-y-8">
          {/* Main Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6 bg-emerald-500/5 border-emerald-500/10">
              <div className="text-zinc-500 text-xs uppercase font-bold tracking-wider mb-1">Total Value</div>
              <div className="text-3xl font-bold text-emerald-500">${parseFloat(portfolio?.total_value || 0).toLocaleString()}</div>
            </Card>
            <Card className="p-6">
              <div className="text-zinc-500 text-xs uppercase font-bold tracking-wider mb-1">Total Stocks</div>
              <div className="text-3xl font-bold text-zinc-100">{portfolio?.stocks?.length || 0}</div>
            </Card>
          </div>

          {/* Holdings Table */}
          <Card className="overflow-hidden">
            <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
              <h2 className="font-bold text-zinc-100 flex items-center gap-2">
                <BarChart3 size={20} className="text-emerald-500" />
                Current Holdings
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-950/50 text-zinc-500 text-xs uppercase tracking-wider">
                    <th className="px-6 py-4 font-semibold">Stock</th>
                    <th className="px-6 py-4 font-semibold text-right">Qty</th>
                    <th className="px-6 py-4 font-semibold text-right">P/E Ratio</th>
                    <th className="px-6 py-4 font-semibold text-right">Price</th>
                    <th className="px-6 py-4 font-semibold text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {portfolio?.stocks?.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">
                        No stocks in this portfolio yet.
                      </td>
                    </tr>
                  ) : (
                    portfolio.stocks.map((s) => (
                      <tr key={s.id} className="hover:bg-zinc-800/30 transition-colors group">
                        <td className="px-6 py-4">
                          <Link to={`/stocks/live/${s.symbol}`} className="flex flex-col">
                            <span className="font-bold text-zinc-100 hover:text-emerald-400 transition-colors">{s.symbol}</span>
                            <span className="text-[10px] text-zinc-500">{s.name}</span>
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-right text-zinc-300">{s.quantity}</td>
                        <td className="px-6 py-4 text-right">
                          <span className={`text-sm ${s.pe_ratio > 25 ? 'text-amber-500' : 'text-zinc-400'}`}>
                            {typeof s.pe_ratio === 'number' ? s.pe_ratio.toFixed(2) : s.pe_ratio || '-'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-zinc-100">
                          ${typeof s.price === 'number' ? s.price.toFixed(2) : s.price || '-'}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => onRemove(s.symbol)}
                            className="text-rose-500 hover:bg-rose-500/10 h-8 w-8 p-0"
                          >
                            <Trash2 size={16} />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {/* AI Insights & Predictions */}
          <div className="space-y-8">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-zinc-100 flex items-center gap-2">
                  <BrainCircuit size={20} className="text-purple-500" />
                  Price Forecast (LR)
                </h2>
                <Button variant="ghost" size="sm" onClick={loadLR} disabled={lrLoading}>
                  {lrLoading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                </Button>
              </div>
              <div className="space-y-3">
                {lrData?.predictions?.map((p) => (
                  <div key={p.symbol} className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
                    <span className="font-bold text-zinc-300">{p.symbol}</span>
                    <div className="text-right">
                      <div className="text-xs text-zinc-500">Predicted Price</div>
                      <div className="text-emerald-500 font-mono font-bold">${p.predicted_next_close?.toFixed(2) ?? '-'}</div>
                    </div>
                  </div>
                ))}
                {!lrData?.predictions?.length && !lrLoading && (
                  <p className="text-center text-zinc-500 text-sm py-4">No forecasts available</p>
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Right: Quick Add & Visuals */}
        <div className="xl:col-span-4 space-y-8">
          <Card className="p-6 overflow-visible relative z-20">
            <h2 className="font-bold text-zinc-100 mb-6 flex items-center gap-2">
              <PlusCircle size={20} className="text-emerald-500" />
              Add to Portfolio
            </h2>
            <div className="relative z-30">
              <Input
                icon={Search}
                placeholder="Search symbol..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="bg-zinc-950"
              />
              <AnimatePresence>
                {suggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl z-50 overflow-hidden"
                  >
                    {suggestions.map((s) => (
                      <button
                        key={s.symbol}
                        onClick={() => onAdd(s.symbol)}
                        className="w-full flex items-center justify-between p-4 hover:bg-zinc-800 transition-colors text-left border-b border-zinc-800 last:border-0"
                      >
                        <div>
                          <div className="font-bold text-zinc-100">{s.symbol}</div>
                          <div className="text-xs text-zinc-500">{s.name}</div>
                        </div>
                        <Plus size={18} className="text-emerald-500" />
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {message.text && (
              <div className={`mt-4 p-3 rounded-xl text-sm border ${
                message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
              }`}>
                {message.text}
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="font-bold text-zinc-100 mb-6 flex items-center gap-2">
              <PieChart size={20} className="text-cyan-500" />
              P/E Distribution
            </h2>
            <PeRatioGraph points={pePoints} />
          </Card>

          <Card className="p-6 bg-zinc-900/30">
            <h2 className="font-bold text-zinc-100 mb-4 flex items-center gap-2">
              <Info size={18} className="text-zinc-500" />
              Quick Tips
            </h2>
            <ul className="space-y-3 text-sm text-zinc-500">
              <li className="flex gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                AI models refresh every 24h for best accuracy.
              </li>
              <li className="flex gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 mt-1.5 shrink-0" />
                P/E ratios above 25 may indicate overvaluation.
              </li>
              <li className="flex gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-1.5 shrink-0" />
                Click on any symbol to view live interactive charts.
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </PageWrapper>
  )
}
