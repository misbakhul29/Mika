import { useEffect, useState, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useBotStore } from '../store/botStore'
import api from '../lib/api'
import { ArrowLeft, MessageSquare, Users, TrendingUp } from 'lucide-react'
import { format } from 'date-fns'

export default function Analytics() {
  const { id, workspaceId } = useParams()
  const { currentBot, fetchBot } = useBotStore()
  const [analytics, setAnalytics] = useState(null)
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const lastBotId = useRef(null)

  useEffect(() => {
    // Prevent double fetch in React StrictMode
    if (id && id !== lastBotId.current) {
      lastBotId.current = id
      fetchBot(id)
      fetchAnalytics()
    }
  }, [id])

  const fetchAnalytics = async () => {
    setLoading(true)
    try {
      const [analyticsRes, conversationsRes] = await Promise.all([
        api.get(`/analytics/${id}`),
        api.get(`/analytics/${id}/conversations?limit=10`)
      ])
      setAnalytics(analyticsRes.data.data)
      setConversations(conversationsRes.data.data)
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading || !analytics) {
    return <div className="text-center py-12">Loading analytics...</div>
  }

  const stats = [
    {
      name: 'Total Conversations',
      value: analytics.summary.totalConversations,
      icon: MessageSquare,
      color: 'bg-blue-500'
    },
    {
      name: 'Active Conversations',
      value: analytics.summary.activeConversations,
      icon: Users,
      color: 'bg-green-500'
    },
    {
      name: 'Total Messages',
      value: analytics.summary.totalMessages,
      icon: MessageSquare,
      color: 'bg-purple-500'
    },
    {
      name: 'Avg Messages/Conv',
      value: analytics.summary.avgMessagesPerConversation,
      icon: TrendingUp,
      color: 'bg-pink-500'
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to={`/${workspaceId}/bots/${id}`} className="btn btn-secondary">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600 mt-1">{currentBot?.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{stat.name}</p>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-xl`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Recent Conversations</h2>
        {conversations.length === 0 ? (
          <p className="text-center py-8 text-gray-600">No conversations yet</p>
        ) : (
          <div className="space-y-4">
            {conversations.map((conv) => (
              <div key={conv._id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium text-gray-900">
                      Session: {conv.sessionId.substring(0, 8)}...
                    </p>
                    <p className="text-sm text-gray-600">
                      {format(new Date(conv.createdAt), 'PPp')}
                    </p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    conv.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {conv.isActive ? 'Active' : 'Ended'}
                  </span>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">
                    <strong>Messages:</strong> {conv.messages.length}
                  </p>
                  {conv.metadata?.domain && (
                    <p className="text-sm text-gray-600">
                      <strong>Domain:</strong> {conv.metadata.domain}
                    </p>
                  )}
                  {conv.messages.length > 0 && (
                    <div className="bg-gray-50 p-3 rounded text-sm">
                      <p className="text-gray-500 mb-1">Last message:</p>
                      <p className="text-gray-900">
                        {conv.messages[conv.messages.length - 1].content.substring(0, 100)}
                        {conv.messages[conv.messages.length - 1].content.length > 100 ? '...' : ''}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
