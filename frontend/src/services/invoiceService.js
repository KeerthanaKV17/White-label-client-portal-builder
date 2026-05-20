import api from './api'

export const invoiceService = {
  list: (params) => api.get('/invoices', { params }).then(r => r.data),
  get: (id) => api.get(`/invoices/${id}`).then(r => r.data),
  create: (data) => api.post('/invoices', data).then(r => r.data),
  update: (id, data) => api.put(`/invoices/${id}`, data).then(r => r.data),
  createPaymentLink: (id) => api.post(`/invoices/${id}/payment-link`).then(r => r.data),
}
