import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { fetchStocks, searchLiveStocks, addStockToPortfolio, fetchPortfolio } from '../api/stocks.js'
import { 
  Search, 
  Plus, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Globe, 
  History,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Filter
} from 'lucide-react'
import { Button, Input, PageWrapper, Card } from '../components/ui'

export default function Stocks() {
  const [stocks, setStocks] = useState([])
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [portfolioId, setPortfolioId] = useState('')
  const [portfolios, setPortfolios] = useState([])
  const [loading, setLoading] = useState(false)
  const [searching, setSearching] = useState(false)
  const [message, setMessage] = useState({ text: '', type: '' })

  async function loadStocks() {
    setLoading(true)
    try {
      const data = await fetchStocks()
      setStocks(data || [])
    } catch {
      setStocks([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPortfolio().then(setPortfolios).catch(() => {})
    loadStocks()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    async function run() {
      if (!query) {
        setResults([])
        return
      }
      setSearching(true)
      try {
        const data = await searchLiveStocks(query, 8)
        setResults(data || [])
      } catch {
        setResults([])
      } finally {
        setSearching(false)
      }
    }
    const timer = setTimeout(run, 500)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  async function onAdd(symbol) {
    if (!portfolioId) {
      setMessage({ text: 'Please select a portfolio first', type: 'error' })
      return
    }
    try {
      await addStockToPortfolio(portfolioId, symbol, 1, 0, new Date().toISOString().slice(0, 10))
      setMessage({ text: `Successfully added ${symbol}`, type: 'success' })
      setTimeout(() => setMessage({ text: '', type: '' }), 3000)
      await loadStocks()
    } catch {
      setMessage({ text: 'Failed to add stock', type: 'error' })
    }
  }

  return (
    <PageWrapper className="container mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-zinc-100 tracking-tight">Market Explorer</h1>
        <p className="text-zinc-500 mt-2 text-lg">Discover and track global market symbols in real-time</p>
      </div>

      {/* Main Search & Actions Bar */}
      <Card className="p-4 mb-8">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Search by symbol (e.g. AAPL, RELIANCE.NS)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="bg-zinc-950"
            />
          </div>
          <div className="w-full lg:w-64">
            <select
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all appearance-none cursor-pointer"
              value={portfolioId}
              onChange={(e) => setPortfolioId(e.target.value)}
            >
              <option value="">Target Portfolio...</option>
              {portfolios.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>
        
        {message.text && (
          <div className={`mt-4 p-3 rounded-xl border flex items-center gap-2 text-sm ${
            message.type === 'success' 
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' 
              : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
          }`}>
            {message.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            {message.text}
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Live Search Results Sidebar */}
        <div className="xl:col-span-4 space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="font-bold text-zinc-100 flex items-center gap-2">
              <Globe size={18} className="text-emerald-500" />
              Live Market
            </h2>
            {searching && <Loader2 size={16} className="animate-spin text-zinc-500" />}
          </div>
          
          <Card className="p-2 min-h-[500px]">
            {!query ? (
              <div className="h-[460px] flex flex-col items-center justify-center text-center p-8">
                <div className="w-16 h-16 bg-zinc-950 rounded-2xl flex items-center justify-center mb-4 text-zinc-700 border border-zinc-800">
                  <Search size={32} />
                </div>
                <h3 className="text-zinc-300 font-medium mb-1">Search for symbols</h3>
                <p className="text-zinc-600 text-sm">Enter a stock ticker to see real-time market data and add it to your portfolio.</p>
              </div>
            ) : results.length === 0 && !searching ? (
              <div className="h-[460px] flex flex-col items-center justify-center text-center p-8 text-zinc-500">
                No symbols found for "{query}"
              </div>
            ) : (
              <div className="space-y-1">
                {results.map((r, idx) => (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={r.symbol}
                    className="p-3 rounded-xl hover:bg-zinc-800/50 flex items-center justify-between group transition-colors border border-transparent hover:border-zinc-800"
                  >
                    <div>
                      <div className="font-bold text-zinc-100">{r.symbol}</div>
                      <div className="text-xs text-zinc-500 truncate max-w-[180px]">{r.name}</div>
                    </div>
                    <Button 
                      variant="ghost" 
                      onClick={() => onAdd(r.symbol)}
                      className="opacity-0 group-hover:opacity-100 h-9 w-9 p-0 flex items-center justify-center rounded-lg"
                    >
                      <Plus size={18} />
                    </Button>
                  </motion.div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Stored Stocks Table */}
        <div className="xl:col-span-8 space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="font-bold text-zinc-100 flex items-center gap-2">
              <History size={18} className="text-cyan-500" />
              Recent Symbols
            </h2>
            <Button variant="ghost" size="sm" className="text-xs gap-1">
              <Filter size={14} />
              Filter
            </Button>
          </div>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-950/50 text-zinc-500 text-xs uppercase tracking-wider">
                    <th className="px-6 py-4 font-semibold">Symbol</th>
                    <th className="px-6 py-4 font-semibold">Name</th>
                    <th className="px-6 py-4 font-semibold text-right">Price</th>
                    <th className="px-6 py-4 font-semibold text-right">52W Range</th>
                    <th className="px-6 py-4 font-semibold text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {loading ? (
                    [1, 2, 3, 4, 5].map(i => (
                      <tr key={i} className="animate-pulse">
                        <td colSpan={5} className="px-6 py-4 h-16 bg-zinc-900/20" />
                      </tr>
                    ))
                  ) : stocks.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">
                        No stored symbols yet.
                      </td>
                    </tr>
                  ) : (
                    stocks.map((s) => (
                      <tr key={s.id} className="hover:bg-zinc-800/30 transition-colors group">
                        <td className="px-6 py-4">
                          <span className="font-bold text-zinc-100 bg-zinc-800/50 px-2 py-1 rounded text-sm">{s.symbol}</span>
                        </td>
                        <td className="px-6 py-4 text-zinc-400 text-sm max-w-[200px] truncate">{s.name}</td>
                        <td className="px-6 py-4 text-right">
                          <span className="font-mono text-zinc-100">${s.price?.toFixed(2) ?? '-'}</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="text-[10px] text-zinc-500 mb-1">High: ${s['52_week_high']?.toFixed(2) ?? '-'}</div>
                          <div className="text-[10px] text-zinc-500">Low: ${s['52_week_low']?.toFixed(2) ?? '-'}</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Button 
                            variant="secondary"
                            size="sm"
                            onClick={() => onAdd(s.symbol)}
                            className="px-4 py-1"
                          >
                            Add
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </PageWrapper>
  )
}
