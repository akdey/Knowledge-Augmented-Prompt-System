import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { documentService, projectService } from '@/services/api'
import type { Document, Project } from '@/services/api'
import { 
  FileUp, 
  FileText, 
  ShieldCheck, 
  Database,
  CheckCircle2,
  Clock,
  Layers,
  Search,
  Activity,
  ArrowLeft
} from 'lucide-react'

const DEFAULT_DOC_TYPE = 'business'

export function DocumentUpload() {
  const { projectId } = useParams<{ projectId: string }>()
  const [project, setProject] = useState<Project | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [docType, setDocType] = useState(DEFAULT_DOC_TYPE)
  const [uploading, setUploading] = useState(false)
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (projectId) {
      fetchProjectData()
    }
  }, [projectId])

  const fetchProjectData = async () => {
    setLoading(true)
    try {
      const [pRes, dRes] = await Promise.all([
        projectService.get(projectId!),
        documentService.list(projectId!)
      ])
      setProject(pRes.data)
      setDocuments(dRes.data)
    } catch (err) {
      console.error('Failed to fetch project data', err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file || !projectId) return
    
    setUploading(true)
    try {
      const res = await documentService.upload(projectId, file, docType)
      setDocuments([res.data, ...documents])
      setFile(null)
    } catch (err) {
      console.error('Upload failed', err)
    } finally {
      setUploading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-20 animate-pulse text-[var(--muted)]">Contextualizing workspace...</div>
  }

  if (!project) {
    return (
      <div className="text-center py-20">
        <h3 className="text-xl font-bold mb-4">Workspace Not Found</h3>
        <Link to="/projects" className="text-[var(--primary)] hover:underline flex items-center justify-center gap-2">
          <ArrowLeft className="h-4 w-4" /> Return to Hub
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
           <Link to="/projects" className="p-2 rounded-lg hover:bg-[var(--accent)]/30 text-[var(--muted)] transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">Institutional Knowledge</h2>
            <p className="text-[var(--muted)] text-sm mt-1">Ingest and taxonomize documents for <span className="text-[var(--foreground)] font-bold">{project.name}</span>.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="premium-card p-6 border-t-4 border-t-[var(--primary)]">
          <div className="flex items-center gap-3 mb-6">
            <FileUp className="h-5 w-5 text-[var(--primary)]" />
            <h3 className="font-bold">Ingestion Portal</h3>
          </div>
          <form onSubmit={handleUpload} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase text-[var(--muted)] tracking-widest px-1">Taxonomy Type</label>
              <select 
                value={docType} 
                onChange={(e) => setDocType(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--accent)]/30 border border-[var(--card-border)] text-sm focus:ring-2 focus:ring-[var(--primary)]/30 outline-none transition-all appearance-none cursor-pointer"
              >
                <option value="business">Business (BRDs, Stories)</option>
                <option value="architecture">Architecture (System Design)</option>
                <option value="ui_ux">UI/UX (Guidelines, Figma)</option>
                <option value="governance">Governance (Security, Compliance)</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase text-[var(--muted)] tracking-widest px-1">Source File</label>
              <div className="relative group">
                <input 
                  type="file" 
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="w-full px-4 py-8 rounded-xl border-2 border-dashed border-[var(--card-border)] bg-[var(--accent)]/10 text-xs text-center cursor-pointer hover:bg-[var(--primary)]/5 hover:border-[var(--primary)]/30 transition-all file:hidden"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none opacity-60 group-hover:opacity-100 transition-opacity">
                   <Layers className="h-6 w-6 mb-2 text-[var(--muted)]" />
                   <span className="text-[10px] font-semibold">{file ? file.name : 'Select PDF, Markdown, or Text'}</span>
                </div>
              </div>
            </div>

            <button type="submit" className="glow-button w-full py-3" disabled={!file || uploading}>
              {uploading ? (
                <span className="flex items-center justify-center gap-2">
                  <Activity className="h-4 w-4 animate-spin" />
                  Contextualizing...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Index and Store
                </span>
              )}
            </button>
          </form>
        </div>

        <div className="glass-panel p-6">
           <div className="flex items-center gap-3 mb-6">
            <Search className="h-5 w-5 text-[var(--muted)]" />
            <h3 className="font-bold opacity-80">RAG Strategy Mapping</h3>
          </div>
          <div className="space-y-6">
            <div className="flex items-start gap-4 p-3 rounded-lg hover:bg-[var(--accent)]/30 transition-colors">
              <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 shadow-sm">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold">Vector Similarity Search</h4>
                <p className="text-[11px] text-[var(--muted)] mt-1 leading-relaxed">High-recall retrieval for user stories and functional requirements.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-3 rounded-lg hover:bg-[var(--accent)]/30 transition-colors">
              <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500 shadow-sm">
                <div className="flex items-center justify-center">
                  <Database className="h-5 w-5" />
                </div>
              </div>
              <div>
                <h4 className="text-sm font-bold">Structural Chunking</h4>
                <p className="text-[11px] text-[var(--muted)] mt-1 leading-relaxed">Preserves parent-child relationships in architecture specs.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-3 rounded-lg hover:bg-[var(--accent)]/30 transition-colors">
              <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 shadow-sm">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold">Constraint Policy Injection</h4>
                <p className="text-[11px] text-[var(--muted)] mt-1 leading-relaxed">Hard-enforces security and governance rules on all AI outputs.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="premium-card overflow-hidden">
        <div className="p-6 border-b border-[var(--card-border)] flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--muted)]">Knowledge Inventory</h3>
          <span className="context-badge">{documents.length} Total</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-[var(--accent)]/30 text-[10px] uppercase font-bold text-[var(--muted)] tracking-wider">
                <th className="px-6 py-4">Context Unit</th>
                <th className="px-6 py-4">Taxonomy</th>
                <th className="px-6 py-4">Volume</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Added</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id} className="border-b border-[var(--card-border)] hover:bg-[var(--accent)]/10 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)]">
                        <FileText className="h-4 w-4" />
                      </div>
                      <span className="font-semibold">{doc.filename}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="context-badge border-[var(--muted)]/20 text-[var(--muted)] lowercase">
                      {doc.doc_type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-[var(--muted)] font-mono text-xs">{(doc.size_bytes / 1024).toFixed(1)} KB</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-green-500 font-bold text-[10px]">
                      <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                      INDEXED
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-[var(--muted)] text-xs font-medium">
                    <div className="flex items-center justify-end gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(doc.uploaded_at).toLocaleDateString()}
                    </div>
                  </td>
                </tr>
              ))}
              {documents.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="opacity-20 flex flex-col items-center">
                       <Database className="h-12 w-12 mb-4" />
                       <p className="text-xs font-semibold uppercase tracking-widest">Connect Knowledge Sources</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
