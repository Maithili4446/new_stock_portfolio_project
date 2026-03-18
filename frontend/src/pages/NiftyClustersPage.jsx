import { useEffect, useMemo, useState } from 'react'
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { Scatter } from 'react-chartjs-2'
import { fetchNiftyClusters } from '../api/stocks.js'
import { 
  Boxes, 
  TrendingUp, 
  Activity, 
  Settings2, 
  RefreshCw, 
  Loader2, 
  Info,
  Layers,
  LayoutGrid,
  Search,
  ChevronRight
} from 'lucide-react'
import { Button, PageWrapper, Card } from '../components/ui'
import { motion, AnimatePresence } from 'framer-motion'

ChartJS.register(LinearScale, PointElement, Tooltip, Legend, Filler)

const CLUSTER_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#84cc16', '#3b82f6']

export default function NiftyClustersPage() {
  const [period, setPeriod] = useState('1y')
  const [interval, setInterval] = useState('1d')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [data, setData] = useState(null)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await fetchNiftyClusters(period, interval)
      setData(res)
    } catch (e) {
      setData(null)
      setError(e?.response?.data?.detail || 'Failed to load NIFTY clusters.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const scatterData = useMemo(() => {
    if (!data?.items?.length) return null
    const clusterMap = new Map()
    for (const item of data.items) {
      const cid = item.cluster_id
      if (!clusterMap.has(cid)) clusterMap.set(cid, { points: [], label: item.cluster_label || `Cluster ${cid}` })
      clusterMap.get(cid).points.push({ x: item.pca_x, y: item.pca_y, symbol: item.symbol })
    }
    const datasets = [...clusterMap.entries()].map(([cid, payload], idx) => ({
      label: payload.label,
      data: payload.points,
      pointRadius: 6,
      pointHoverRadius: 10,
      borderColor: CLUSTER_COLORS[idx % CLUSTER_COLORS.length],
      backgroundColor: `${CLUSTER_COLORS[idx % CLUSTER_COLORS.length]}33`,
      borderWidth: 2,
    }))
    return { datasets }
  }, [data])

  const scatterOptions = {
    responsive: true,
    maintainAspectRatio: false,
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
        padding: 12,
        callbacks: {
          label: (ctx) => {
            const p = ctx.raw
            return ` ${p.symbol} | PCA: (${p.x.toFixed(2)}, ${p.y.toFixed(2)})`
          }
        }
      }
    },
    scales: {
      x: { 
        grid: { color: '#27272a' },
        ticks: { color: '#52525b' },
        title: { display: true, text: 'Principal Component 1', color: '#52525b' }
      },
      y: { 
        grid: { color: '#27272a' },
        ticks: { color: '#52525b' },
        title: { display: true, text: 'Principal Component 2', color: '#52525b' }
      },
    }
  }

  return (
    <PageWrapper className="container mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <div className="flex items-center gap-2 text-emerald-500 font-bold mb-2">
            <Boxes size={20} />
            <span>ALGORITHMIC CLUSTERING</span>
          </div>
          <h1 className="text-4xl font-bold text-zinc-100 tracking-tight">NIFTY Clusters</h1>
          <p className="text-zinc-500 mt-2 text-lg">K-Means segmentation based on momentum and volatility features</p>
        </div>
        
        <div className="flex items-center gap-3">
          <select 
            className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 appearance-none cursor-pointer"
            value={period} 
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="1y">1 Year</option>
            <option value="2y">2 Years</option>
            <option value="5y">5 Years</option>
          </select>
          <Button 
            onClick={load} 
            disabled={loading}
            className="flex items-center gap-2"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
            {loading ? 'Clustering...' : 'Run Analysis'}
          </Button>
        </div>
      </div>

      {error && (
        <Card className="p-4 mb-8 bg-rose-500/10 border-rose-500/20 text-rose-500 flex items-center gap-3">
          <Info size={18} />
          {error}
        </Card>
      )}

      {!data && !loading && (
        <div className="h-[60vh] flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-zinc-800 rounded-3xl">
          <div className="w-20 h-20 bg-zinc-900 rounded-2xl flex items-center justify-center mb-6 text-zinc-700">
            <LayoutGrid size={40} />
          </div>
          <h3 className="text-2xl font-bold text-zinc-300 mb-2">Analyze Market Structure</h3>
          <p className="text-zinc-500 max-w-md">Run the K-Means clustering algorithm to identify distinct groups of NIFTY stocks based on their performance profiles.</p>
        </div>
      )}

      {loading && (
        <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
          <Loader2 size={48} className="animate-spin text-emerald-500" />
          <p className="text-zinc-500 font-medium">Extracting features and running PCA...</p>
        </div>
      )}

      {data && (
        <div className="space-y-8">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6">
              <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Universe Size</div>
              <div className="text-3xl font-black text-zinc-100">{data.universe_size}</div>
              <div className="text-[10px] text-zinc-600 mt-2">Active NIFTY symbols</div>
            </Card>
            <Card className="p-6">
              <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Optimal K</div>
              <div className="text-3xl font-black text-emerald-500">{data.selected_k}</div>
              <div className="text-[10px] text-zinc-600 mt-2">Silhouette validated</div>
            </Card>
            <Card className="p-6">
              <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Dimensions</div>
              <div className="text-3xl font-black text-cyan-500">{data.features_used?.length || 0}</div>
              <div className="text-[10px] text-zinc-600 mt-2">Feature space depth</div>
            </Card>
            <Card className="p-6">
              <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1">Period</div>
              <div className="text-3xl font-black text-amber-500">{data.period}</div>
              <div className="text-[10px] text-zinc-600 mt-2">{data.interval} intervals</div>
            </Card>
          </div>

          {/* Cluster Map */}
          <Card className="p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
                <Activity size={20} className="text-emerald-500" />
                Cluster Map (PCA Projection)
              </h2>
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <Info size={14} />
                2D visualization of high-dimensional data
              </div>
            </div>
            <div className="h-[500px]">
              {scatterData && <Scatter data={scatterData} options={scatterOptions} />}
            </div>
          </Card>

          {/* Detailed Summary Table */}
          <Card className="overflow-hidden">
            <div className="p-6 border-b border-zinc-800">
              <h2 className="font-bold text-zinc-100 flex items-center gap-2">
                <Layers size={20} className="text-emerald-500" />
                Cluster Performance Summary
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-950/50 text-zinc-500 text-[10px] uppercase tracking-widest">
                    <th className="px-6 py-4 font-bold">ID</th>
                    <th className="px-6 py-4 font-bold">Label</th>
                    <th className="px-6 py-4 font-bold text-right">Count</th>
                    <th className="px-6 py-4 font-bold text-right">Ret 1M</th>
                    <th className="px-6 py-4 font-bold text-right">Ret 6M</th>
                    <th className="px-6 py-4 font-bold text-right">Vol 1Y</th>
                    <th className="px-6 py-4 font-bold text-right">Max DD</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {(data.cluster_summary || []).map((row, idx) => (
                    <tr key={row.cluster_id} className="hover:bg-zinc-800/30 transition-colors">
                      <td className="px-6 py-4">
                        <span className="w-6 h-6 rounded flex items-center justify-center text-xs font-bold text-zinc-950" style={{ backgroundColor: CLUSTER_COLORS[idx % CLUSTER_COLORS.length] }}>
                          {row.cluster_id}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-zinc-100">{row.cluster_label}</td>
                      <td className="px-6 py-4 text-right text-zinc-400 font-mono">{row.count}</td>
                      <td className="px-6 py-4 text-right">
                        <span className={parseFloat(row.ret_1m) >= 0 ? 'text-emerald-500' : 'text-rose-500'}>
                          {row.ret_1m}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={parseFloat(row.ret_6m) >= 0 ? 'text-emerald-500' : 'text-rose-500'}>
                          {row.ret_6m}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-zinc-400 font-mono">{row.vol_1y}%</td>
                      <td className="px-6 py-4 text-right text-rose-500 font-mono">{row.max_drawdown_1y}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </PageWrapper>
  )
}
