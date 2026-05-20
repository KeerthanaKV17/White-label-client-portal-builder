import api from './api'

export const agencyService = {
  get: () => api.get('/agency').then(r => r.data),
  update: (data) => api.put('/agency', data).then(r => r.data),
  updateBranding: (data) => api.put('/agency/branding', data).then(r => r.data),
  uploadLogo: (formData) => api.post('/agency/logo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data),
  getPublic: (slug) => api.get(`/agency/public/${slug}`).then(r => r.data),
}
