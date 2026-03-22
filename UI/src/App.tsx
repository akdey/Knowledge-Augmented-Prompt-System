import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { MainLayout } from '@/layout/MainLayout'
import { ProjectList } from '@/features/projects/ProjectList'
import { DocumentUpload } from '@/features/documents/DocumentUpload'
import { RAGPlayground } from '@/features/playground/RAGPlayground'
import { BurnDashboard } from '@/features/monitoring/BurnDashboard'
import { 
  Zap, 
  TrendingUp, 
  Target, 
  Cpu, 
  Layers,
  Search,
  ShieldCheck,
  Settings
} from 'lucide-react'

function DashboardCard({ title, value, subtext, icon: Icon }: any) {
  return (
    <div className="premium-card p-6 flex flex-col justify-between hover:scale-[1.02]">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">{title}</span>
        <div className="p-2 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)]">
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div>
        <p className="text-3xl font-bold tracking-tight">{value}</p>
        <p className="text-[10px] text-[var(--muted)] font-medium mt-1">{subtext}</p>
      </div>
    </div>
  )
}

function Dashboard() {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <DashboardCard title="Total Units" value="4.2M" subtext="Refined in last 24h" icon={Layers} />
        <DashboardCard title="Avg Burn Rate" value="$12.40" subtext="Per day (optimized)" icon={TrendingUp} />
        <DashboardCard title="Context Health" value="92%" subtext="Institutional precision" icon={Target} />
        <DashboardCard title="Active Models" value="GPT-4o" subtext="Standard orchestration" icon={Cpu} />
      </div>
      
      <div className="glass-panel p-12 text-center border-dashed border-2 flex flex-col items-center justify-center">
        <div className="h-16 w-16 bg-[var(--primary)]/10 rounded-full flex items-center justify-center mb-6">
           <Zap className="h-8 w-8 text-[var(--primary)]" />
        </div>
        <h3 className="text-xl font-bold mb-2">Platform Pulse Active</h3>
        <p className="text-[var(--muted)] text-sm max-w-md mx-auto">
          Context-Lens is actively monitoring your developer workflows and document taxonomy for performance gains.
        </p>
      </div>
    </div>
  )
}

function Placeholder({ title, icon: Icon }: { title: string, icon: any }) {
  return (
    <div className="flex h-[500px] flex-col items-center justify-center rounded-2xl glass-panel border-dashed border-2 opacity-60">
      <Icon className="h-12 w-12 mb-4 text-[var(--muted)] opacity-20" />
      <span className="text-sm font-bold uppercase tracking-widest text-[var(--muted)]">{title}</span>
      <p className="text-xs text-[var(--muted)] mt-2 italic font-serif">Awaiting final telemetry...</p>
    </div>
  )
}

function App() {
  return (
    <Router>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/playground" element={<RAGPlayground />} />
          <Route path="/trace" element={<Placeholder title="Trace IDE" icon={Search} />} />
          <Route path="/projects/:projectId/documents" element={<DocumentUpload />} />
          <Route path="/projects" element={<ProjectList />} />
          <Route path="/monitoring" element={<BurnDashboard />} />
          <Route path="/governance" element={<Placeholder title="Governance Lens" icon={ShieldCheck} />} />
          <Route path="/settings" element={<Placeholder title="Global Settings" icon={Settings} />} />
        </Routes>
      </MainLayout>
    </Router>
  )
}

export default App
