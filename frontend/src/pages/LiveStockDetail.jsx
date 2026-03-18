import { useEffect, useState, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchLiveStockBySymbol, fetchHistoricalBySymbol } from '../api/stocks.js'
import { 
  ArrowLeft, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  DollarSign, 
  BarChart3, 
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  RefreshCw,
  Info,
  Plus
} from 'lucide-react'
import { Button, PageWrapper, Card } from '../components/ui'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)

export default function LiveStockDetail() {
  const { symbol } = useParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [lastUpdate, setLastUpdate] = useState(new Date())
  
  const [historicalData, setHistoricalData] = useState([])
  const [chartPeriod, setChartPeriod] = useState('1mo')
  const [chartLoading, setChartLoading] = useState(false)

  const chartData = useMemo(() => {
    if (!historicalData.length) return null
    const positive = (data?.change || 0) >= 0
    const color = positive ? '#10b981' : '#f43f5e'
    
    return {
      labels: historicalData.map((p) => {
        const d = new Date(p.date)
        return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      }),
      datasets: [
        {
          label: 'Close Price',
          data: historicalData.map((p) => p.close_price),
          borderColor: color,
          backgroundColor: (context) => {
            const ctx = context.chart.ctx
            const gradient = ctx.createLinearGradient(0, 0, 0, 400)
            if (positive) {
              gradient.addColorStop(0, 'rgba(16, 185, 129, 0.15)')
              gradient.addColorStop(1, 'rgba(16, 185, 129, 0)')
            } else {
              gradient.addColorStop(0, 'rgba(244, 63, 94, 0.15)')
              gradient.addColorStop(1, 'rgba(244, 63, 94, 0)')
            }
            return gradient
          },
          fill: true,
          pointRadius: 1,
          hoverRadius: 5,
          pointBackgroundColor: color,
          borderWidth: 2,
          tension: 0.3,
        }
      ]
    }
  }, [historicalData, data?.change])

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#18181b',
        titleColor: '#f4f4f5',
        bodyColor: '#a1a1aa',
        borderColor: '#27272a',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        callbacks: {
          label: (context) => ` $${context.parsed.y.toFixed(2)}`
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#52525b', maxTicksLimit: 6 }
      },
      y: {
        grid: { color: '#27272a' },
        ticks: { color: '#52525b', callback: (v) => `$${v.toFixed(0)}` }
      }
    }
  }

  useEffect(() => {
    async function loadHistory() {
      setChartLoading(true)
      try {
        // frontend api uses interval='1mo' as default, but we should use interval='1d' or similar
        const d = await fetchHistoricalBySymbol(symbol, chartPeriod, '1d')
        setHistoricalData(d.prices || [])
      } catch (err) {
        console.error('Failed to load history:', err)
      } finally {
        setChartLoading(false)
      }
    }
    loadHistory()
  }, [symbol, chartPeriod])

  useEffect(() => {
    let timer
    async function poll() {
      try {
        const d = await fetchLiveStockBySymbol(symbol)
        setData(d)
        setLastUpdate(new Date())
        timer = setTimeout(poll, 10000) // Poll every 10 seconds for live feel
      } catch {
        setError('Failed to load real-time data')
      }
    }
    poll()
    return () => clearTimeout(timer)
  }, [symbol])

  if (error) return (
    <PageWrapper className="container mx-auto px-6 py-12 flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mb-4 text-rose-500">
        <Info size={32} />
      </div>
      <h2 className="text-2xl font-bold text-zinc-100 mb-2">Something went wrong</h2>
      <p className="text-zinc-500 mb-6 max-w-md">{error}</p>
      <Link to="/stocks">
        <Button variant="secondary">Back to Market</Button>
      </Link>
    </PageWrapper>
  )

  if (!data) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <Loader2 className="animate-spin text-emerald-500" size={48} />
      <p className="text-zinc-500 animate-pulse">Fetching live market data...</p>
    </div>
  )

  const isPositive = data.change >= 0

  return (
    <PageWrapper className="container mx-auto px-6 py-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <Link to="/stocks">
            <Button variant="ghost" className="p-2 h-10 w-10 flex items-center justify-center">
              <ArrowLeft size={20} />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-black text-zinc-100 tracking-tight uppercase">{symbol}</h1>
              <span className="px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                Real-time
              </span>
            </div>
            <p className="text-zinc-500 font-medium">{data.name || 'Market Asset'}</p>
          </div>
        </div>

        <div className="flex flex-col items-end">
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-mono font-bold text-zinc-100">${data.price?.toFixed(2)}</span>
            <div className={`flex items-center gap-1 font-bold ${isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
              {isPositive ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
              <span>{Math.abs(data.change)?.toFixed(2)}%</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-600 mt-1">
            <Clock size={12} />
            Last updated: {lastUpdate.toLocaleTimeString()}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Chart Area */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="p-6 h-[500px] flex flex-col bg-zinc-950/30 relative">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Activity className="text-emerald-500" size={18} />
                <span className="text-sm font-bold text-zinc-400">Interactive Visualization</span>
              </div>
              
              <div className="flex gap-1 bg-zinc-900/50 p-1 rounded-lg border border-zinc-800">
                {['5d', '1mo', '3mo', '1y'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setChartPeriod(p)}
                    className={`px-3 py-1 rounded-md text-xs font-bold uppercase transition-all ${chartPeriod === p ? 'bg-emerald-500 text-zinc-950 shadow-lg' : 'text-zinc-500 hover:text-zinc-200'}`}
                  >
                    {p === '5d' ? '1W' : p === '1mo' ? '1M' : p === '3mo' ? '3M' : '1Y'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 min-h-0 relative">
              {chartLoading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-zinc-500">
                  <Loader2 className="animate-spin text-emerald-500" size={32} />
                  <p className="text-xs animate-pulse">Loading technicals...</p>
                </div>
              ) : chartData ? (
                <Line data={chartData} options={chartOptions} />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-zinc-500 gap-2">
                  <div className="w-12 h-12 bg-zinc-900/50 rounded-full flex items-center justify-center border border-zinc-800">
                    <BarChart3 size={20} className="text-zinc-600" />
                  </div>
                  <p className="text-sm text-zinc-400">No data for this interval</p>
                  <p className="text-xs text-zinc-600">Try switching to a larger period</p>
                </div>
              )}
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-bold text-zinc-400 text-xs uppercase tracking-widest mb-4">Volume Analysis</h3>
              <div className="flex items-end gap-2 mb-2">
                <span className="text-2xl font-bold text-zinc-100">{data.volume?.toLocaleString() || '-'}</span>
                <span className="text-zinc-600 text-sm mb-1">units</span>
              </div>
              <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '65%' }}
                  className="bg-cyan-500 h-full rounded-full" 
                />
              </div>
            </Card>
            <Card className="p-6">
              <h3 className="font-bold text-zinc-400 text-xs uppercase tracking-widest mb-4">Day Range</h3>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-zinc-500 font-mono">${(data.price * 0.98).toFixed(2)}</span>
                <span className="text-xs text-zinc-500 font-mono">${(data.price * 1.02).toFixed(2)}</span>
              </div>
              <div className="w-full bg-zinc-900 h-1.5 rounded-full relative">
                <motion.div 
                  initial={{ left: '50%' }}
                  animate={{ left: '62%' }}
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-emerald-500 rounded-full border-2 border-zinc-950 shadow-lg shadow-emerald-500/50" 
                />
              </div>
            </Card>
          </div>
        </div>

        {/* Right Sidebar: Stats & Actions */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="p-6">
            <h3 className="font-bold text-zinc-100 mb-6 flex items-center gap-2">
              <Activity size={18} className="text-emerald-500" />
              Market Statistics
            </h3>
            <div className="space-y-4">
              {[
                { label: 'Open', value: `$${(data.price * 0.99).toFixed(2)}` },
                { label: 'Prev Close', value: `$${(data.price / (1 + data.change/100)).toFixed(2)}` },
                { label: 'High', value: `$${(data.price * 1.01).toFixed(2)}` },
                { label: 'Low', value: `$${(data.price * 0.98).toFixed(2)}` },
                { label: 'Mkt Cap', value: '42.8B' },
                { label: 'P/E Ratio', value: '18.4' },
              ].map((stat, i) => (
                <div key={i} className="flex justify-between items-center py-3 border-b border-zinc-800 last:border-0">
                  <span className="text-zinc-500 text-sm">{stat.label}</span>
                  <span className="text-zinc-200 font-mono text-sm font-medium">{stat.value}</span>
                </div>
              ))}
            </div>
          </Card>



          <Card className="p-6 border-dashed border-zinc-800">
            <div className="flex items-center gap-3 text-zinc-500 mb-4">
              <Info size={18} />
              <h4 className="text-sm font-bold">Trading Note</h4>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Real-time quotes are provided by the StockAI data engine. Prices may have a delay of up to 15 minutes depending on exchange connectivity.
            </p>
          </Card>
        </div>
      </div>
    </PageWrapper>
  )
}
