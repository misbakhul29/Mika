import { useEffect, useState, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useBotStore } from '../store/botStore'
import { ArrowLeft, Copy, Settings, BarChart3, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'

export default function BotDetail() {
  const { id, workspaceId } = useParams()
  const { currentBot, fetchBot, regenerateApiKey, loading } = useBotStore()
  const [regenerating, setRegenerating] = useState(false)
  const lastBotId = useRef(null)

  useEffect(() => {
    // Prevent double fetch in React StrictMode
    if (id && id !== lastBotId.current) {
      lastBotId.current = id
      fetchBot(id)
    }
  }, [id])

  const handleCopyApiKey = () => {
    navigator.clipboard.writeText(currentBot.apiKey)
    toast.success('API key copied to clipboard!')
  }

  const handleRegenerateKey = async () => {
    if (window.confirm('Are you sure? This will invalidate the current API key.')) {
      setRegenerating(true)
      try {
        await regenerateApiKey(id)
        toast.success('API key regenerated successfully!')
      } catch (error) {
        toast.error('Failed to regenerate API key')
      } finally {
        setRegenerating(false)
      }
    }
  }

  const handleCopyWidget = () => {
    const widgetCode = `<script src="http://localhost:8080/widget.js"></script>
<script>
  MikaChat.init({
    apiKey: '${currentBot.apiKey}',
    apiUrl: 'http://localhost:5000/api'
  });
</script>`
    navigator.clipboard.writeText(widgetCode)
    toast.success('Widget code copied to clipboard!')
  }

  if (loading || !currentBot) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to={`/${workspaceId}/bots`} className="btn btn-secondary">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{currentBot.name}</h1>
            <p className="text-gray-600 mt-1">{currentBot.description || 'No description'}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link to={`/${workspaceId}/bots/${id}/analytics`} className="btn btn-secondary flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Analytics
          </Link>
          <Link to={`/${workspaceId}/bots/${id}/settings`} className="btn btn-primary flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Settings
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-sm font-medium text-gray-500 mb-1">Status</h3>
          <p className={`text-2xl font-bold ${currentBot.isActive ? 'text-green-600' : 'text-gray-600'}`}>
            {currentBot.isActive ? 'Active' : 'Inactive'}
          </p>
        </div>
        <div className="card">
          <h3 className="text-sm font-medium text-gray-500 mb-1">Conversations</h3>
          <p className="text-2xl font-bold text-gray-900">{currentBot.totalConversations || 0}</p>
        </div>
        <div className="card">
          <h3 className="text-sm font-medium text-gray-500 mb-1">Messages</h3>
          <p className="text-2xl font-bold text-gray-900">{currentBot.totalMessages || 0}</p>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">API Key</h2>
        <p className="text-sm text-gray-600 mb-4">
          Use this API key to integrate the chatbot widget into your website.
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            readOnly
            value={currentBot.apiKey}
            className="input font-mono text-sm flex-1"
          />
          <button onClick={handleCopyApiKey} className="btn btn-secondary">
            <Copy className="w-5 h-5" />
          </button>
          <button
            onClick={handleRegenerateKey}
            disabled={regenerating}
            className="btn btn-secondary disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${regenerating ? 'animate-spin' : ''}`} />
          </button>
        </div>
        <p className="text-xs text-red-600 mt-2">
          ⚠️ Keep your API key secret! Regenerating will invalidate the old key.
        </p>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Widget Integration</h2>
        <p className="text-sm text-gray-600 mb-4">
          Add this code to your website before the closing {'</body>'} tag:
        </p>
        <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm overflow-x-auto">
          <pre>{`<script src="http://localhost:8080/widget.js"></script>
<script>
  MikaChat.init({
    apiKey: '${currentBot.apiKey}',
    apiUrl: 'http://localhost:5000/api'
  });
</script>`}</pre>
        </div>
        <button onClick={handleCopyWidget} className="mt-4 btn btn-secondary flex items-center gap-2">
          <Copy className="w-5 h-5" />
          Copy Widget Code
        </button>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Allowed Domains</h2>
        {currentBot.allowedDomains && currentBot.allowedDomains.length > 0 ? (
          <ul className="space-y-2">
            {currentBot.allowedDomains.map((domain, index) => (
              <li key={index} className="flex items-center gap-2 text-sm">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                {domain}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-600">No domain restrictions (all domains allowed)</p>
        )}
      </div>
    </div>
  )
}
