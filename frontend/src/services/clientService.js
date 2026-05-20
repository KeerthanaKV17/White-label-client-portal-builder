import api from './api'

export const clientService = {
  list: (params) => api.get('/clients', { params }).then(r => r.data),
  get: (id) => api.get(`/clients/${id}`).then(r => r.data),
  create: (data) => api.post('/clients', data).then(r => r.data),
  update: (id, data) => api.put(`/clients/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/clients/${id}`),
  invite: (id) => api.post(`/clients/${id}/invite`).then(r => r.data),
}
