import { useEffect, useState, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useBotStore } from '../store/botStore'
import { ArrowLeft, Save } from 'lucide-react'
import toast from 'react-hot-toast'

export default function BotSettings() {
  const { id, workspaceId } = useParams()
  const navigate = useNavigate()
  const { currentBot, fetchBot, updateBot, loading } = useBotStore()
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState(null)
  const lastBotId = useRef(null)

  useEffect(() => {
    // Prevent double fetch in React StrictMode
    if (id && id !== lastBotId.current) {
      lastBotId.current = id
      fetchBot(id)
    }
  }, [id])

  useEffect(() => {
    if (currentBot) {
      setFormData({
        name: currentBot.name,
        description: currentBot.description || '',
        isActive: currentBot.isActive,
        allowedDomains: currentBot.allowedDomains?.join(', ') || '',
        settings: {
          welcomeMessage: currentBot.settings?.welcomeMessage || 'Hello! How can I help you?',
          placeholder: currentBot.settings?.placeholder || 'Type your message...',
          systemPrompt: currentBot.settings?.systemPrompt || 'You are a helpful assistant.',
          maxHistoryLength: currentBot.settings?.maxHistoryLength || 10,
          theme: {
            primaryColor: currentBot.settings?.theme?.primaryColor || '#3B82F6',
            fontFamily: currentBot.settings?.theme?.fontFamily || 'Arial, sans-serif',
            position: currentBot.settings?.theme?.position || 'bottom-right',
          },
          ai: {
            model: currentBot.settings?.ai?.model || 'gemini-2.5-flash',
            temperature: currentBot.settings?.ai?.temperature || 0.7,
            maxOutputTokens: currentBot.settings?.ai?.maxOutputTokens || 1024,
            topK: currentBot.settings?.ai?.topK || 40,
            topP: currentBot.settings?.ai?.topP || 0.95,
          },
        },
      })
    }
  }, [currentBot])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      const updateData = {
        ...formData,
        allowedDomains: formData.allowedDomains
          .split(',')
          .map(d => d.trim())
          .filter(d => d),
      }
      await updateBot(id, updateData)
      toast.success('Settings saved successfully!')
      navigate(`/${workspaceId}/bots/${id}`)
    } catch (error) {
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !formData) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to={`/${workspaceId}/bots/${id}`} className="btn btn-secondary">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Bot Settings</h1>
            <p className="text-gray-600 mt-1">{currentBot.name}</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Settings */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Basic Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bot Name *
              </label>
              <input
                type="text"
                required
                className="input"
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
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-4 h-4 text-primary-600 rounded"
              />
              <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
                Active
              </label>
            </div>
          </div>
        </div>

        {/* Chat Settings */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Chat Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Welcome Message
              </label>
              <input
                type="text"
                className="input"
                value={formData.settings.welcomeMessage}
                onChange={(e) => setFormData({
                  ...formData,
                  settings: { ...formData.settings, welcomeMessage: e.target.value }
                })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Input Placeholder
              </label>
              <input
                type="text"
                className="input"
                value={formData.settings.placeholder}
                onChange={(e) => setFormData({
                  ...formData,
                  settings: { ...formData.settings, placeholder: e.target.value }
                })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                System Prompt
              </label>
              <textarea
                rows={4}
                className="input"
                placeholder="Define how the AI should behave..."
                value={formData.settings.systemPrompt}
                onChange={(e) => setFormData({
                  ...formData,
                  settings: { ...formData.settings, systemPrompt: e.target.value }
                })}
              />
              <p className="text-xs text-gray-500 mt-1">
                This prompt defines the AI's personality and behavior
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max History Length
              </label>
              <input
                type="number"
                min="1"
                max="50"
                className="input"
                value={formData.settings.maxHistoryLength}
                onChange={(e) => setFormData({
                  ...formData,
                  settings: { ...formData.settings, maxHistoryLength: parseInt(e.target.value) }
                })}
              />
              <p className="text-xs text-gray-500 mt-1">
                Number of previous messages to include in context
              </p>
            </div>
          </div>
        </div>

        {/* AI Settings */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">AI Configuration</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Model
              </label>
              <select
                className="input"
                value={formData.settings.ai.model}
                onChange={(e) => setFormData({
                  ...formData,
                  settings: {
                    ...formData.settings,
                    ai: { ...formData.settings.ai, model: e.target.value }
                  }
                })}
              >
                <option value="gemini-2.5-flash">Gemini 2.5 Flash (Recommended)</option>
                <option value="gemini-pro">Gemini Pro</option>
                <option value="gemini-pro-vision">Gemini Pro Vision</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Temperature: {formData.settings.ai.temperature}
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                className="w-full"
                value={formData.settings.ai.temperature}
                onChange={(e) => setFormData({
                  ...formData,
                  settings: {
                    ...formData.settings,
                    ai: { ...formData.settings.ai, temperature: parseFloat(e.target.value) }
                  }
                })}
              />
              <p className="text-xs text-gray-500 mt-1">
                Higher values make output more random (0-1)
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Output Tokens
              </label>
              <input
                type="number"
                min="100"
                max="2048"
                step="100"
                className="input"
                value={formData.settings.ai.maxOutputTokens}
                onChange={(e) => setFormData({
                  ...formData,
                  settings: {
                    ...formData.settings,
                    ai: { ...formData.settings.ai, maxOutputTokens: parseInt(e.target.value) }
                  }
                })}
              />
            </div>
          </div>
        </div>

        {/* Theme Settings */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Widget Theme</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Primary Color
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
                  value={formData.settings.theme.primaryColor}
                  onChange={(e) => setFormData({
                    ...formData,
                    settings: {
                      ...formData.settings,
                      theme: { ...formData.settings.theme, primaryColor: e.target.value }
                    }
                  })}
                />
                <input
                  type="text"
                  className="input flex-1"
                  value={formData.settings.theme.primaryColor}
                  onChange={(e) => setFormData({
                    ...formData,
                    settings: {
                      ...formData.settings,
                      theme: { ...formData.settings.theme, primaryColor: e.target.value }
                    }
                  })}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Position
              </label>
              <select
                className="input"
                value={formData.settings.theme.position}
                onChange={(e) => setFormData({
                  ...formData,
                  settings: {
                    ...formData.settings,
                    theme: { ...formData.settings.theme, position: e.target.value }
                  }
                })}
              >
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-left">Bottom Left</option>
              </select>
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Security</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Allowed Domains (comma-separated)
            </label>
            <input
              type="text"
              className="input"
              placeholder="example.com, app.example.com"
              value={formData.allowedDomains}
              onChange={(e) => setFormData({ ...formData, allowedDomains: e.target.value })}
            />
            <p className="text-xs text-gray-500 mt-1">
              Leave empty to allow all domains
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link to={`/${workspaceId}/bots/${id}`} className="btn btn-secondary">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
