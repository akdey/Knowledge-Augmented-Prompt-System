import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
})

export interface Project {
  id: string
  name: string
  description?: string
  model_id: string
  created_at: string
  context_health: number
}

export interface ProjectCreate {
  name: string
  description?: string
  model_id: string
}

export interface Document {
  id: string
  filename: string
  doc_type: string
  project_id: string
  uploaded_at: string
  size_bytes: number
  status: string
}

export interface TraceChunk {
  content: string
  score: number
  metadata: Record<string, any>
}

export interface EnhanceResponse {
  answer?: string
  enhanced_prompt?: string
  chunks?: TraceChunk[]
  enforced_rules?: TraceChunk[]
}

export const projectService = {
  list: () => api.get<Project[]>('/projects/'),
  get: (id: string) => api.get<Project>(`/projects/${id}`),
  createPost: (project: ProjectCreate) => api.post<Project>('/projects/', project),
  delete: (id: string) => api.delete(`/projects/${id}`),
}

export const documentService = {
  upload: (projectId: string, file: File, docType: string) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('doc_type', docType)
    return api.post<Document>(`/documents/${projectId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  list: (projectId: string) => api.get<Document[]>(`/documents/${projectId}`),
}

export const enhanceService = {
  enhance: (projectId: string, query: string, strategy: string = 'standard') => 
    api.get<EnhanceResponse>('/enhance/', { 
      params: { project_id: projectId, query, strategy } 
    }),
}

export default api
