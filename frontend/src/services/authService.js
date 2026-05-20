import api from './api'

export const authService = {
  registerAgency: (data) => api.post('/auth/register/agency', data).then(r => r.data),
  register: (data) => api.post('/auth/register', data).then(r => r.data),
  login: async (data) => {
    const res = await api.post('/auth/login', data)
    localStorage.setItem('access_token', res.data.access_token)
    localStorage.setItem('refresh_token', res.data.refresh_token)
    return res.data
  },
  logout: () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
  },
  getMe: () => api.get('/auth/me').then(r => r.data),
}
