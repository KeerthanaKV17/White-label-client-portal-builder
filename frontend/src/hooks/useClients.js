import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { clientService } from '../services/clientService'
import toast from 'react-hot-toast'

export function useClients(params) {
  return useQuery({ queryKey: ['clients', params], queryFn: () => clientService.list(params) })
}

export function useClient(id) {
  return useQuery({ queryKey: ['client', id], queryFn: () => clientService.get(id), enabled: !!id })
}

export function useCreateClient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: clientService.create,
    onSuccess: () => { qc.invalidateQueries(['clients']); toast.success('Client created') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to create client'),
  })
}

export function useUpdateClient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => clientService.update(id, data),
    onSuccess: () => { qc.invalidateQueries(['clients']); toast.success('Client updated') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to update client'),
  })
}

export function useDeleteClient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: clientService.delete,
    onSuccess: () => { qc.invalidateQueries(['clients']); toast.success('Client deleted') },
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to delete client'),
  })
}

export function useInviteClient() {
  return useMutation({
    mutationFn: clientService.invite,
    onSuccess: () => toast.success('Client invited successfully'),
    onError: (e) => toast.error(e.response?.data?.detail || 'Failed to invite client'),
  })
}
