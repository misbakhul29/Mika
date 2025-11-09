import { NavLink, useParams } from 'react-router-dom'
import { LayoutDashboard, Bot, BarChart3, Settings, LogOut } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import WorkspaceSelector from './WorkspaceSelector'
import clsx from 'clsx'

export default function Sidebar() {
  const { logout, user } = useAuthStore()
  const { workspaceId } = useParams()

  const navigation = [
    { name: 'Dashboard', href: `/${workspaceId}/dashboard`, icon: LayoutDashboard },
    { name: 'Bots', href: `/${workspaceId}/bots`, icon: Bot },
  ]

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-primary-600">Mika Chatbot</h1>
        <p className="text-sm text-gray-500 mt-1">Admin Dashboard</p>
      </div>

      {/* Workspace Selector */}
      <div className="border-b border-gray-200 py-4">
        <WorkspaceSelector />
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                isActive
                  ? 'bg-primary-50 text-primary-700 font-medium'
                  : 'text-gray-700 hover:bg-gray-100'
              )
            }
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="px-4 py-3 mb-2">
          <p className="text-sm font-medium text-gray-900">{user?.name}</p>
          <p className="text-xs text-gray-500">{user?.email}</p>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  )
}
