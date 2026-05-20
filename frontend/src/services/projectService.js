import api from './api'

export const projectService = {
  list: (params) => api.get('/projects', { params }).then(r => r.data),
  get: (id) => api.get(`/projects/${id}`).then(r => r.data),
  create: (data) => api.post('/projects', data).then(r => r.data),
  update: (id, data) => api.put(`/projects/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/projects/${id}`),

  addMilestone: (projectId, data) => api.post(`/projects/${projectId}/milestones`, data).then(r => r.data),
  updateMilestone: (projectId, milestoneId, data) => api.put(`/projects/${projectId}/milestones/${milestoneId}`, data).then(r => r.data),
  deleteMilestone: (projectId, milestoneId) => api.delete(`/projects/${projectId}/milestones/${milestoneId}`),

  addDeliverable: (projectId, milestoneId, data) => api.post(`/projects/${projectId}/milestones/${milestoneId}/deliverables`, data).then(r => r.data),
  updateDeliverable: (deliverableId, data) => api.put(`/projects/deliverables/${deliverableId}`, data).then(r => r.data),
}
