import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AdminLayout from './components/Layout'
import CustomerLayout from './components/CustomerLayout'
import Login from './pages/Login'
import Index from './pages/Index'
import ConsultCreate from './pages/consult/ConsultCreate'
import ConsultList from './pages/consult/ConsultList'
import ConsultDetail from './pages/consult/ConsultDetail'
import ReportView from './pages/report/ReportView'
import Profile from './pages/profile/Profile'
import Dashboard from './pages/Dashboard'
import KnowledgeList from './pages/KnowledgeList'
import KnowledgeEdit from './pages/KnowledgeEdit'
import KnowledgePending from './pages/KnowledgePending'
import KnowledgeImport from './pages/KnowledgeImport'
import AdminConsultList from './pages/ConsultList'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/" element={<CustomerLayout />}>
          <Route index element={<Index />} />
          <Route path="consult/list" element={<ConsultList />} />
          <Route path="consult/detail/:id" element={<ConsultDetail />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="/consult/create/:step" element={<ConsultCreate />} />
        <Route path="/report/:id" element={<ReportView />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="knowledge" element={<KnowledgeList />} />
          <Route path="knowledge/edit/:id" element={<KnowledgeEdit />} />
          <Route path="knowledge/pending" element={<KnowledgePending />} />
          <Route path="knowledge/import" element={<KnowledgeImport />} />
          <Route path="consults" element={<AdminConsultList />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
