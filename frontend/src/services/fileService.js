import api from './api'

export const fileService = {
  list: (projectId, params) => api.get(`/projects/${projectId}/files`, { params }).then(r => r.data),
  upload: (projectId, formData) => api.post(`/projects/${projectId}/files`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data),
  delete: (projectId, fileId) => api.delete(`/projects/${projectId}/files/${fileId}`),
}
