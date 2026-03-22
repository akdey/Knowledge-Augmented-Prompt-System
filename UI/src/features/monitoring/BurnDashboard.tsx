import { useState, useEffect } from 'react'
import { projectService } from '@/services/api'
import type { Project } from '@/services/api'
import { 
  TrendingUp, 
  Coins, 
  AlertTriangle,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Target,
  BarChart3,
  Cpu,
  Zap
} from 'lucide-react'

export function BurnDashboard() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    projectService.list().then(resp => {
      setProjects(resp.data)
      setLoading(false)
    })
  }, [])

  const stats = [
    { label: 'Units Refined', value: '4.2M', change: '+12%', trending: 'up', icon: Coins, color: 'text-blue-500' },
    { label: 'Burn Rate/Day', value: '$12.40', change: '-4%', trending: 'down', icon: TrendingUp, color: 'text-green-500' },
    { label: 'Context Health', value: '92.4%', change: '+2.1%', trending: 'up', icon: Target, color: 'text-purple-500' },
    { label: 'RAG Efficiency', value: '0.88', change: '+0.02', trending: 'up', icon: Zap, color: 'text-amber-500' },
  ]

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Performance Analytics</h2>
          <p className="text-[var(--muted)] text-sm mt-1">Real-time unit distribution and cost monitoring.</p>
        </div>
        <div className="flex items-center gap-2 group cursor-pointer">
          <div className="h-10 w-10 glass-panel flex items-center justify-center text-[var(--primary)] group-hover:shadow-lg transition-all">
             <BarChart3 className="h-5 w-5" />
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="premium-card p-6 border-b-4 border-b-transparent hover:border-b-[var(--primary)] transition-all">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">{stat.label}</span>
              <stat.icon className={`h-5 w-5 ${stat.color} opacity-80`} />
            </div>
            <div className="text-3xl font-bold tracking-tight mb-2">{stat.value}</div>
            <div className="flex items-center gap-1.5">
              {stat.trending === 'up' ? (
                <div className="bg-green-500/10 p-1 rounded">
                  <ArrowUpRight className="h-3 w-3 text-green-500" />
                </div>
              ) : (
                <div className="bg-red-500/10 p-1 rounded">
                  <ArrowDownRight className="h-3 w-3 text-red-500" />
                </div>
              )}
              <span className={`text-xs font-bold ${stat.trending === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                {stat.change}
              </span>
              <span className="text-[10px] text-[var(--muted)] font-medium">vs week average</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-7">
        {/* Resource Allocation */}
        <div className="lg:col-span-4 glass-panel p-8 shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-8 opacity-5">
              <Cpu className="h-40 w-40" />
           </div>
           <div className="relative z-10">
              <div className="mb-8">
                <h3 className="text-xl font-bold">In-Flight Units</h3>
                <p className="text-[var(--muted)] text-sm">Active context utilization per project workspace.</p>
              </div>
              
              <div className="space-y-8">
                {projects.map((project) => (
                  <div key={project.id} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-[var(--accent)] flex items-center justify-center text-[var(--primary)]">
                           <Activity className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-bold leading-none">{project.name}</p>
                          <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-tight">{project.model_id}</span>
                        </div>
                      </div>
                      <span className="text-sm font-extrabold text-[var(--primary)]">{(project.context_health * 100).toFixed(0)}%</span>
                    </div>
                    <div className="h-2 w-full bg-[var(--accent)] rounded-full overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-[var(--primary)] to-indigo-400 h-full transition-all duration-1000 shadow-[0_0_10px_var(--primary-glow)]" 
                        style={{ width: `${project.context_health * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
                {projects.length === 0 && !loading && (
                  <div className="text-center py-20 opacity-30">
                     <Activity className="h-10 w-10 mx-auto mb-4" />
                     <p className="text-xs font-bold uppercase tracking-widest">No active telemetry found.</p>
                  </div>
                )}
              </div>
           </div>
        </div>

        {/* Efficiency Insights */}
        <div className="lg:col-span-3 space-y-6">
          <div className="premium-card p-6 bg-amber-500/5 border-amber-500/10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Dormant Overheads
              </h3>
              <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded uppercase">Urgent</span>
            </div>
            <div className="space-y-4">
              <p className="text-xs leading-relaxed opacity-80">
                Standard RAG in <strong className="text-[var(--foreground)]">Alpha-Stream</strong> is yielding 30% higher token density than current thresholds.
              </p>
              <button className="w-full py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 rounded-lg text-xs font-bold transition-colors">
                Initialize Optimization Cycle
              </button>
            </div>
          </div>

          <div className="premium-card p-6 bg-blue-500/5 border-blue-500/10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Activity className="h-4 w-4 text-blue-500" />
                Model Tuning
              </h3>
            </div>
            <p className="text-xs leading-relaxed opacity-80 mb-4">
              Switching to <strong className="text-[var(--foreground)]">Architectural Lens</strong> for spec documents could improve intent precision by 12%.
            </p>
            <div className="flex -space-x-2">
               {[1,2,3].map(i => (
                 <div key={i} className="h-6 w-6 rounded-full border-2 border-[var(--card)] bg-[var(--accent)] flex items-center justify-center text-[10px] font-bold text-[var(--muted)]">
                    #
                 </div>
               ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
