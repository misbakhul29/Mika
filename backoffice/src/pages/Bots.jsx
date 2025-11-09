import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useBotStore } from '../store/botStore'
import workspaceStore from '../store/workspaceStore'
import { Plus, Bot, Settings, Trash2, Eye, Copy } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Bots() {
  const { bots, fetchBots, deleteBot, loading } = useBotStore()
  const { currentWorkspace, hasPermission } = workspaceStore()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const lastWorkspaceId = useRef(null)

  const canCreateBots = hasPermission('canCreateBots')
  const canDeleteBots = hasPermission('canDeleteBots')

  useEffect(() => {
    // Prevent double fetch in React StrictMode
    if (currentWorkspace && currentWorkspace._id !== lastWorkspaceId.current) {
      lastWorkspaceId.current = currentWorkspace._id
      fetchBots(currentWorkspace._id)
    }
  }, [currentWorkspace])

  const handleDelete = async (id, name) => {
    if (!canDeleteBots) {
      toast.error('You do not have permission to delete bots')
      return
    }

    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await deleteBot(id)
        toast.success('Bot deleted successfully')
      } catch (error) {
        toast.error('Failed to delete bot')
      }
    }
  }

  if (!currentWorkspace) {
    return (
      <div className="card text-center py-12">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No workspace selected</h3>
        <p className="text-gray-600">Please select or create a workspace to manage bots</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Bots</h1>
          <p className="text-gray-600 mt-1">Manage your chatbots in {currentWorkspace.name}</p>
        </div>
        {canCreateBots && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Create New Bot
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading...</p>
        </div>
      ) : bots.length === 0 ? (
        <div className="card text-center py-12">
          <Bot className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No bots yet</h3>
          <p className="text-gray-600 mb-6">Create your first chatbot to get started</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary"
          >
            Create Your First Bot
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bots.map((bot) => (
            <div key={bot._id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bot.isActive ? 'bg-green-100' : 'bg-gray-100'}`}>
                  <Bot className={`w-6 h-6 ${bot.isActive ? 'text-green-600' : 'text-gray-600'}`} />
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${bot.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                  {bot.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">{bot.name}</h3>
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                {bot.description || 'No description provided'}
              </p>

              <div className="grid grid-cols-2 gap-4 mb-4 py-4 border-y border-gray-200">
                <div>
                  <p className="text-xs text-gray-500">Conversations</p>
                  <p className="text-lg font-semibold">{bot.totalConversations || 0}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Messages</p>
                  <p className="text-lg font-semibold">{bot.totalMessages || 0}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Link
                  to={`/bots/${bot._id}`}
                  className="flex-1 btn btn-secondary flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  View
                </Link>
                <Link
                  to={`/bots/${bot._id}/settings`}
                  className="btn btn-secondary"
                >
                  <Settings className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => handleDelete(bot._id, bot.name)}
                  className="btn btn-secondary text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateModal && (
        <CreateBotModal onClose={() => setShowCreateModal(false)} />
      )}
    </div>
  )
}

function CreateBotModal({ onClose }) {
  const { createBot } = useBotStore()
  const { currentWorkspace } = workspaceStore()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await createBot({
        ...formData,
        workspaceId: currentWorkspace._id
      })
      toast.success('Bot created successfully!')
      onClose()
    } catch (error) {
      toast.error('Failed to create bot')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <h2 className="text-2xl font-bold mb-6">Create New Bot</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bot Name *
            </label>
            <input
              type="text"
              required
              className="input"
              placeholder="e.g., Customer Support Bot"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              className="input"
              placeholder="Describe what this bot does..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 btn btn-primary disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Bot'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
