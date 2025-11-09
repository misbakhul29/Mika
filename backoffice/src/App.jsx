import { Routes, Route, Navigate, useParams } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import workspaceStore from './store/workspaceStore'
import Layout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Bots from './pages/Bots'
import BotDetail from './pages/BotDetail'
import BotSettings from './pages/BotSettings'
import Analytics from './pages/Analytics'
import WorkspaceSettings from './pages/WorkspaceSettings'
import NewWorkspace from './pages/NewWorkspace'
import AcceptInvitation from './pages/AcceptInvitation'
import { useEffect } from 'react'

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? children : <Navigate to="/login" />
}

function PublicRoute({ children }) {
  const { isAuthenticated } = useAuthStore()
  return !isAuthenticated ? children : <Navigate to="/workspaces" />
}

// Wrapper to set workspace from URL
function WorkspaceRouteWrapper({ children }) {
  const { workspaceId } = useParams()
  const { workspaces, currentWorkspace, setCurrentWorkspace } = workspaceStore()
  
  useEffect(() => {
    if (workspaceId && workspaces.length > 0) {
      const workspace = workspaces.find(w => w._id === workspaceId)
      if (workspace && (!currentWorkspace || currentWorkspace._id !== workspaceId)) {
        setCurrentWorkspace(workspace)
      }
    }
  }, [workspaceId, workspaces, currentWorkspace, setCurrentWorkspace])
  
  return children
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />
      <Route path="/register" element={
        <PublicRoute>
          <Register />
        </PublicRoute>
      } />
      
      {/* Accept Invitation - Requires auth but outside Layout */}
      <Route path="/accept-invitation" element={
        <PrivateRoute>
          <AcceptInvitation />
        </PrivateRoute>
      } />
      
      {/* Create Workspace - Outside workspace context */}
      <Route path="/workspaces/new" element={
        <PrivateRoute>
          <NewWorkspace />
        </PrivateRoute>
      } />
      
      {/* Workspace-scoped routes */}
      <Route path="/:workspaceId" element={
        <PrivateRoute>
          <WorkspaceRouteWrapper>
            <Layout />
          </WorkspaceRouteWrapper>
        </PrivateRoute>
      }>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="bots" element={<Bots />} />
        <Route path="bots/:id" element={<BotDetail />} />
        <Route path="bots/:id/settings" element={<BotSettings />} />
        <Route path="bots/:id/analytics" element={<Analytics />} />
        <Route path="settings" element={<WorkspaceSettings />} />
      </Route>
      
      {/* Root redirect - will be handled by WorkspaceSelector */}
      <Route path="/" element={
        <PrivateRoute>
          <Navigate to="/workspaces" replace />
        </PrivateRoute>
      } />
      
      {/* Fallback for /workspaces - redirect to first workspace or create new */}
      <Route path="/workspaces" element={
        <PrivateRoute>
          <WorkspaceRedirect />
        </PrivateRoute>
      } />
    </Routes>
  )
}

// Component to redirect to first workspace or create new one
function WorkspaceRedirect() {
  const { workspaces } = workspaceStore()
  
  useEffect(() => {
    if (workspaces.length > 0) {
      // Redirect to first workspace
      window.location.href = `/${workspaces[0]._id}/dashboard`
    } else {
      // Redirect to create workspace
      window.location.href = '/workspaces/new'
    }
  }, [workspaces])
  
  return <div className="flex items-center justify-center h-screen">Loading...</div>
}

export default App
