import { useState, useEffect } from 'react'
import { projectService, enhanceService } from '@/services/api'
import type { Project, EnhanceResponse } from '@/services/api'
import { 
  Zap, 
  Search, 
  History, 
  Layers, 
  Eye, 
  ShieldCheck,
  ChevronRight,
  Target
} from 'lucide-react'


export function RAGPlayground() {
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<string>('')
  const [strategy, setStrategy] = useState<string>('standard')
  const [query, setQuery] = useState<string>('')
  const [result, setResult] = useState<EnhanceResponse | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadProjects()
  }, [])

  const loadProjects = async () => {
    try {
      const resp = await projectService.list()
      setProjects(resp.data)
      if (resp.data.length > 0) setSelectedProject(resp.data[0].id)
    } catch (err) {
      console.error("Failed to load projects", err)
    }
  }

  const handleEnhance = async () => {
    if (!selectedProject || !query) return
    setLoading(true)
    try {
      const resp = await enhanceService.enhance(selectedProject, query, strategy)
      setResult(resp.data)
    } catch (err) {
      console.error("Enhancement failed", err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header & Controls */}
      <div className="glass-panel p-6 flex flex-col gap-6 md:flex-row md:items-center md:justify-between shadow-xl shadow-[var(--primary-glow)]">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">RAG Playground</h2>
          <p className="text-[var(--muted)] text-sm">Optimize your project "lens" through real-time verification.</p>
        </div>
        
        <div className="flex items-center gap-3 flex-wrap">
          <select 
            value={selectedProject} 
            onChange={(e) => setSelectedProject(e.target.value)}
            className="px-4 py-2 rounded-lg bg-[var(--card)] border border-[var(--card-border)] text-sm focus:ring-2 focus:ring-[var(--primary)]/30 outline-none"
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <select 
            value={strategy} 
            onChange={(e) => setStrategy(e.target.value)}
            className="px-4 py-2 rounded-lg bg-[var(--card)] border border-[var(--card-border)] text-sm focus:ring-2 focus:ring-[var(--primary)]/30 outline-none"
          >
            <option value="standard">Standard RAG</option>
            <option value="governance">Governance Lens</option>
            <option value="architecture">Architectural Lens</option>
          </select>

          <button 
            onClick={handleEnhance} 
            disabled={loading || !query}
            className="glow-button flex items-center gap-2"
          >
            {loading ? <Zap className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
            Enhance Prompt
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Input & Output */}
        <div className="lg:col-span-2 space-y-6">
          <div className="premium-card p-6">
            <div className="flex items-center justify-between mb-4">
               <div className="flex items-center gap-2">
                <Search className="h-5 w-5 text-[var(--primary)]" />
                <h3 className="font-bold">Raw Developer Query</h3>
              </div>
            </div>
            <textarea 
              placeholder="E.g. 'Implement a Kafka consumer with retry logic in Python'..."
              className="w-full min-h-[180px] p-4 rounded-xl bg-[var(--accent)]/20 border border-[var(--card-border)] font-mono text-sm resize-none focus:ring-2 focus:ring-[var(--primary)]/30 outline-none transition-all"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {result && (
            <div className="grid gap-6 md:grid-cols-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="premium-card p-5 border-l-4 border-l-[var(--muted)]">
                <div className="flex items-center gap-2 mb-3">
                  <Eye className="h-4 w-4 text-[var(--muted)]" />
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Original Intent</span>
                </div>
                <p className="text-xs text-[var(--muted)] italic leading-relaxed whitespace-pre-wrap">
                  {query}
                </p>
              </div>

              <div className="premium-card p-5 border-l-4 border-l-green-500 bg-green-500/5">
                <div className="flex items-center gap-2 mb-3">
                  <ShieldCheck className="h-4 w-4 text-green-600" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-green-600">Lensed Output</span>
                </div>
                <div className="text-sm font-semibold leading-relaxed whitespace-pre-wrap">
                  {result.answer || result.enhanced_prompt}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Trace Panel */}
        <div className="space-y-6">
          <div className="glass-panel flex flex-col h-[600px] shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-[var(--card-border)] bg-[var(--card)]/50">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-[var(--primary)]" />
                <h3 className="text-sm font-bold">Contextual Trace</h3>
              </div>
              <p className="text-[10px] text-[var(--muted)] mt-1">Institutional data injected into prompt.</p>
            </div>
            
            <div className="flex-1 overflow-auto">
              {!result && (
                <div className="p-10 text-center">
                  <Layers className="h-10 w-10 mx-auto mb-4 opacity-10" />
                  <p className="text-xs text-[var(--muted)]">Waiting for enhancement cycle...</p>
                </div>
              )}
              {result && (result.chunks || result.enforced_rules)?.map((chunk, idx) => (
                <div key={idx} className="p-5 border-b border-[var(--card-border)] hover:bg-[var(--accent)]/30 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <span className="context-badge border-[var(--primary)]/30 text-[var(--primary)]">
                       Unit #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1 text-[10px] text-green-500 font-bold">
                      <Target className="h-3 w-3" />
                      {chunk.score.toFixed(3)}
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--foreground)] opacity-90 mb-3">
                    {chunk.content}
                  </p>
                  <div className="flex items-center gap-1 text-[9px] text-[var(--muted)] font-mono">
                    <ChevronRight className="h-3 w-3" />
                    {chunk.metadata.filename || 'system_policy.md'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
