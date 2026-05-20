import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { invoiceService } from '../services/invoiceService'
import toast from 'react-hot-toast'

export function useInvoices(params) {
  return useQuery({ queryKey: ['invoices', params], queryFn: () => invoiceService.list(params) })
}

export function useInvoice(id) {
  return useQuery({ queryKey: ['invoice', id], queryFn: () => invoiceService.get(id), enabled: !!id })
}

export function useCreateInvoice() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: invoiceService.create,
    onSuccess: () => { qc.invalidateQueries(['invoices']); toast.success('Invoice created') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to create invoice'),
  })
}

export function useCreatePaymentLink() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: invoiceService.createPaymentLink,
    onSuccess: (data) => {
      qc.invalidateQueries(['invoices'])
      toast.success('Payment link created')
      return data
    },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to create payment link'),
  })
}
