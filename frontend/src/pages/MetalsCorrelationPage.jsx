import { useEffect, useMemo, useState } from 'react'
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
import { Line, Scatter } from 'react-chartjs-2'
import { fetchMetalsCorrelation } from '../api/stocks.js'
import { 
  Layers, 
  TrendingUp, 
  ArrowUpRight, 
  BarChart3, 
  RefreshCw, 
  Loader2, 
  Info,
  Activity,
  Maximize2
} from 'lucide-react'
import { Button, PageWrapper, Card } from '../components/ui'
import { motion } from 'framer-motion'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)

function MetricCard({ label, value, sub, delay = 0 }) {
  return (
    <Card className="p-6 relative overflow-hidden group" delay={delay}>
      <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">{label}</div>
      <div className="text-2xl font-black text-zinc-100 mt-1 break-words leading-tight group-hover:text-emerald-400 transition-colors">
        {value}
      </div>
      {sub && <div className="text-[10px] text-zinc-600 mt-2 font-medium">{sub}</div>}
      <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
        <Activity size={80} />
      </div>
    </Card>
  )
}

export default function MetalsCorrelationPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await fetchMetalsCorrelation('5y', '1d')
      setData(res)
    } catch (e) {
      setData(null)
      setError(e?.response?.data?.detail || 'Failed to load metals correlation data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const lineData = useMemo(() => {
    if (!data?.series) return null
    return {
      labels: data.series.dates,
      datasets: [
        {
          label: 'Gold',
          data: data.series.gold_close,
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245, 158, 11, 0.05)',
          fill: true,
          yAxisID: 'yGold',
          pointRadius: 0,
          borderWidth: 2,
          tension: 0.4
        },
        {
          label: 'Silver',
          data: data.series.silver_close,
          borderColor: '#94a3b8',
          backgroundColor: 'rgba(148, 163, 184, 0.05)',
          fill: true,
          yAxisID: 'ySilver',
          pointRadius: 0,
          borderWidth: 2,
          tension: 0.4
        }
      ]
    }
  }, [data])

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: { 
      legend: { 
        position: 'top',
        labels: { color: '#71717a', font: { family: 'Inter', weight: '600' }, usePointStyle: true }
      },
      tooltip: {
        backgroundColor: '#18181b',
        titleColor: '#f4f4f5',
        bodyColor: '#a1a1aa',
        borderColor: '#27272a',
        borderWidth: 1,
        padding: 12
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#52525b', maxTicksLimit: 12 }
      },
      yGold: {
        type: 'linear',
        position: 'left',
        grid: { color: '#27272a' },
        ticks: { color: '#f59e0b' },
        title: { display: true, text: 'Gold (USD)', color: '#f59e0b' }
      },
      ySilver: {
        type: 'linear',
        position: 'right',
        grid: { display: false },
        ticks: { color: '#94a3b8' },
        title: { display: true, text: 'Silver (USD)', color: '#94a3b8' }
      }
    }
  }

  const scatterData = useMemo(() => {
    if (!data?.series) return null
    const points = data.series.price_scatter_silver.map((x, i) => ({
      x,
      y: data.series.price_scatter_gold[i]
    }))
    const fit = data.series.price_scatter_silver.map((x, i) => ({
      x,
      y: data.series.price_fit_gold[i]
    }))
    return {
      datasets: [
        {
          type: 'scatter',
          label: 'Historical Points',
          data: points,
          borderColor: 'rgba(16, 185, 129, 0.5)',
          backgroundColor: 'rgba(16, 185, 129, 0.2)',
          pointRadius: 3
        },
        {
          type: 'line',
          label: 'Regression Fit',
          data: fit,
          borderColor: '#f43f5e',
          backgroundColor: 'transparent',
          pointRadius: 0,
          borderWidth: 2,
          borderDash: [5, 5]
        }
      ]
    }
  }, [data])

  const scatterOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { 
      legend: { 
        position: 'top',
        labels: { color: '#71717a', font: { family: 'Inter', weight: '600' } }
      }
    },
    scales: {
      x: {
        type: 'linear',
        grid: { color: '#27272a' },
        ticks: { color: '#52525b' },
        title: { display: true, text: 'Silver Price', color: '#52525b' }
      },
      y: {
        grid: { color: '#27272a' },
        ticks: { color: '#52525b' },
        title: { display: true, text: 'Gold Price', color: '#52525b' }
      }
    }
  }

  return (
    <PageWrapper className="container mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <div className="flex items-center gap-2 text-amber-500 font-bold mb-2">
            <Layers size={20} />
            <span>COMMODITIES ANALYSIS</span>
          </div>
          <h1 className="text-4xl font-bold text-zinc-100 tracking-tight">Metals Correlation</h1>
          <p className="text-zinc-500 mt-2 text-lg">Statistical relationship between Gold and Silver assets</p>
        </div>
        
        <Button 
          onClick={load} 
          disabled={loading}
          variant="secondary"
          className="flex items-center gap-2"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
          {loading ? 'Analyzing...' : 'Refresh Data'}
        </Button>
      </div>

      {error && (
        <Card className="p-4 mb-8 bg-rose-500/10 border-rose-500/20 text-rose-500 flex items-center gap-3">
          <Info size={18} />
          {error}
        </Card>
      )}

      {loading && !data && (
        <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
          <Loader2 size={48} className="animate-spin text-emerald-500" />
          <p className="text-zinc-500 font-medium">Running statistical regression...</p>
        </div>
      )}

      {data && (
        <div className="space-y-8">
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
            <MetricCard 
              label="Return Correlation" 
              value={data.correlation_returns} 
              sub={`Period: ${data.period} | Int: ${data.interval}`} 
              delay={0}
            />
            <MetricCard 
              label="Price Correlation" 
              value={data.correlation_prices} 
              sub={`Analyzed Rows: ${data.rows_used}`} 
              delay={0.1}
            />
            <MetricCard
              label="Return Regression"
              value={`Slope: ${data.linear_regression.slope}`}
              sub={`R² Score: ${data.linear_regression.r2}`}
              delay={0.2}
            />
            <MetricCard
              label="Price Regression"
              value={`Slope: ${data.price_regression.slope}`}
              sub={`R² Score: ${data.price_regression.r2}`}
              delay={0.3}
            />
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <Card className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
                  <Activity size={20} className="text-emerald-500" />
                  Price Series
                </h2>
                <span className="text-xs font-bold text-zinc-500 bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800">
                  Last 5 Years
                </span>
              </div>
              <div className="h-[400px]">
                {lineData && <Line data={lineData} options={lineOptions} />}
              </div>
            </Card>

            <Card className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
                  <TrendingUp size={20} className="text-rose-500" />
                  Correlation Scatter
                </h2>
                <Maximize2 size={18} className="text-zinc-600 cursor-pointer hover:text-zinc-300 transition-colors" />
              </div>
              <div className="h-[400px]">
                {scatterData && <Scatter data={scatterData} options={scatterOptions} />}
              </div>
            </Card>
          </div>

          {/* Analysis Note */}
          <Card className="p-6 bg-zinc-900/30 border-dashed">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500 mt-1">
                <Info size={20} />
              </div>
              <div>
                <h4 className="text-zinc-200 font-bold mb-1">Statistical Significance</h4>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  A price correlation of <span className="text-emerald-500 font-bold">{data.correlation_prices}</span> indicates a 
                  {parseFloat(data.correlation_prices) > 0.8 ? ' very strong positive ' : ' moderate '} 
                  relationship between Gold and Silver. This data is derived from daily closing prices and is intended for educational and research purposes.
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </PageWrapper>
  )
}
