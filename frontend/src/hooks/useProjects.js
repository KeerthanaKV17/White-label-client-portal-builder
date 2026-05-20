import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { projectService } from '../services/projectService'
import toast from 'react-hot-toast'

export function useProjects(params) {
  return useQuery({ queryKey: ['projects', params], queryFn: () => projectService.list(params) })
}

export function useProject(id) {
  return useQuery({ queryKey: ['project', id], queryFn: () => projectService.get(id), enabled: !!id })
}

export function useCreateProject() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: projectService.create,
    onSuccess: () => { qc.invalidateQueries(['projects']); toast.success('Project created') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to create project'),
  })
}

export function useUpdateProject() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => projectService.update(id, data),
    onSuccess: (_, { id }) => { qc.invalidateQueries(['projects']); qc.invalidateQueries(['project', id]); toast.success('Project updated') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to update project'),
  })
}

export function useDeleteProject() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: projectService.delete,
    onSuccess: () => { qc.invalidateQueries(['projects']); toast.success('Project deleted') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to delete project'),
  })
}

export function useAddMilestone() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ projectId, data }) => projectService.addMilestone(projectId, data),
    onSuccess: (_, { projectId }) => { qc.invalidateQueries(['project', projectId]); toast.success('Milestone added') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to add milestone'),
  })
}

export function useUpdateDeliverable() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => projectService.updateDeliverable(id, data),
    onSuccess: () => { qc.invalidateQueries(['projects']); toast.success('Deliverable updated') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to update deliverable'),
  })
}
