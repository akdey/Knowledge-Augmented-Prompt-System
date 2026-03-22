import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { projectService } from '@/services/api'
import type { Project, ProjectCreate } from '@/services/api'
import { Plus, Trash2, ExternalLink, Database, Activity } from 'lucide-react'
import { ConfirmModal } from '@/components/ConfirmModal'

const DEFAULT_MODEL = 'gpt-4o'

export function ProjectList() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [newProject, setNewProject] = useState<ProjectCreate>({
    name: '',
    description: '',
    model_id: DEFAULT_MODEL
  })

  // Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null)

  const fetchProjects = async () => {
    try {
      const res = await projectService.list()
      setProjects(res.data)
    } catch (err) {
      console.error('Failed to fetch projects', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProjects()
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProject.name) return
    try {
      await projectService.createPost(newProject)
      setNewProject({ name: '', description: '', model_id: DEFAULT_MODEL })
      fetchProjects()
    } catch (err) {
      console.error('Failed to create project', err)
    }
  }

  const handleDeleteClick = (id: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setProjectToDelete(id)
    setIsDeleteModalOpen(true)
  }

  const confirmDelete = async () => {
    if (!projectToDelete) return
    try {
      await projectService.delete(projectToDelete)
      fetchProjects()
    } catch (err) {
      console.error('Failed to delete project', err)
    } finally {
      setProjectToDelete(null)
    }
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[var(--foreground)]">Workspace Hub</h2>
          <p className="text-[var(--muted)] text-sm mt-1">Manage isolated project contexts and health metrics.</p>
        </div>
      </div>

      {/* Creation Card */}
      <div className="premium-card p-6 bg-gradient-to-br from-[var(--card)] to-[var(--accent)]/30">
        <div className="flex items-center gap-3 mb-4">
          <Database className="h-5 w-5 text-[var(--primary)]" />
          <h3 className="font-bold text-[var(--foreground)]">Initialize New Project</h3>
        </div>
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input 
            placeholder="Project Name" 
            value={newProject.name}
            onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
            className="px-4 py-2 rounded-lg bg-[var(--card)] border border-[var(--card-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 transition-all"
          />
          <input 
            placeholder="Description (Optional)" 
            value={newProject.description}
            onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
            className="px-4 py-2 rounded-lg bg-[var(--card)] border border-[var(--card-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 transition-all"
          />
          <button type="submit" className="glow-button flex items-center justify-center gap-2">
            <Plus className="h-4 w-4" />
            Create Project
          </button>
        </form>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-3 text-center py-20 animate-pulse text-[var(--muted)]">Syncing project data...</div>
        ) : projects.length === 0 ? (
          <div className="glass-panel col-span-3 text-center py-16 border-dashed border-2">
            <Database className="h-10 w-10 mx-auto mb-4 opacity-20" />
            <p className="text-[var(--muted)] text-sm">No project contexts found. Create your first workspace above.</p>
          </div>
        ) : (
          projects.map((project) => (
            <div key={project.id} className="premium-card group hover:-translate-y-1">
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-lg font-bold truncate leading-tight">{project.name}</h4>
                  <span className="context-badge border-[var(--primary)]/30 text-[var(--primary)] bg-[var(--primary)]/5">
                    {project.model_id}
                  </span>
                </div>
                <p className="text-[var(--muted)] text-xs line-clamp-3 min-h-[48px] leading-relaxed">
                  {project.description || 'Institutional context for this workspace has not been summarized yet.'}
                </p>
              </div>
              
              <div className="px-6 py-4 flex items-center justify-between border-t border-[var(--card-border)] bg-[var(--accent)]/20">
                <div className="flex items-center gap-2">
                  <Activity className="h-3 w-3 text-green-500" />
                  <span className="text-[10px] uppercase font-bold text-[var(--muted)]">Health:</span>
                  <span className="text-[10px] font-bold text-green-500">{(project.context_health * 100).toFixed(0)}%</span>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button 
                    onClick={(e) => handleDeleteClick(project.id, e)}
                    className="p-1.5 rounded-md hover:bg-red-500/10 text-red-500/60 hover:text-red-500 transition-colors"
                    title="Delete Project"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <Link 
                    to={`/projects/${project.id}/documents`}
                    className="p-1.5 rounded-md hover:bg-[var(--primary)]/10 text-[var(--muted)] hover:text-[var(--primary)] transition-colors"
                    title="Manage Context"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal 
        isOpen={isDeleteModalOpen}
        title="Delete Project?"
        message="This will permanently remove the project context and all associated documents. This action cannot be undone."
        confirmText="Permanently Delete"
        isDanger={true}
        onConfirm={confirmDelete}
        onClose={() => setIsDeleteModalOpen(false)}
      />
    </div>
  )
}
