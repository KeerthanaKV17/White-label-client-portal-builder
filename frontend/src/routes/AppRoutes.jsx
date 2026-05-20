import { Routes, Route, Navigate } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'

import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'

import DashboardLayout from '../layouts/DashboardLayout'
import AgencyDashboard from '../pages/agency/Dashboard'
import Clients from '../pages/agency/Clients'
import Projects from '../pages/agency/Projects'
import ProjectDetail from '../pages/agency/ProjectDetail'
import Analytics from '../pages/agency/Analytics'
import Settings from '../pages/agency/Settings'
import Invoices from '../pages/agency/Invoices'

import ClientLayout from '../layouts/ClientLayout'
import ClientDashboard from '../pages/client/ClientDashboard'
import ClientProjects from '../pages/client/ClientProjects'
import ClientProjectDetail from '../pages/client/ClientProjectDetail'
import ClientInvoices from '../pages/client/ClientInvoices'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute roles={['agency_admin', 'agency_member']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AgencyDashboard />} />
        <Route path="clients" element={<Clients />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:id" element={<ProjectDetail />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route
        path="/portal"
        element={
          <ProtectedRoute roles={['client']}>
            <ClientLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ClientDashboard />} />
        <Route path="projects" element={<ClientProjects />} />
        <Route path="projects/:id" element={<ClientProjectDetail />} />
        <Route path="invoices" element={<ClientInvoices />} />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
