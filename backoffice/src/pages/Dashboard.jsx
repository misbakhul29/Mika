import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useBotStore } from '../store/botStore'
import { Bot, MessageSquare, Activity, Plus } from 'lucide-react'

export default function Dashboard() {
  const { bots, fetchBots } = useBotStore()
  const { workspaceId } = useParams()
  const hasFetched = useRef(false)

  useEffect(() => {
    // Prevent double fetch in React StrictMode
    if (hasFetched.current) return
    hasFetched.current = true
    
    fetchBots()
  }, [])

  const totalBots = bots.length
  const activeBots = bots.filter(bot => bot.isActive).length
  const totalConversations = bots.reduce((acc, bot) => acc + (bot.totalConversations || 0), 0)
  const totalMessages = bots.reduce((acc, bot) => acc + (bot.totalMessages || 0), 0)

  const stats = [
    { name: 'Total Bots', value: totalBots, icon: Bot, color: 'bg-blue-500' },
    { name: 'Active Bots', value: activeBots, icon: Activity, color: 'bg-green-500' },
    { name: 'Conversations', value: totalConversations, icon: MessageSquare, color: 'bg-purple-500' },
    { name: 'Messages', value: totalMessages, icon: MessageSquare, color: 'bg-pink-500' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <Link to={`/${workspaceId}/bots`} className="btn btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Create Bot
        </Link>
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
        <h2 className="text-xl font-semibold mb-4">Recent Bots</h2>
        {bots.length === 0 ? (
          <div className="text-center py-12">
            <Bot className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No bots yet</h3>
            <p className="text-gray-600 mb-4">Get started by creating your first chatbot</p>
            <Link to={`/${workspaceId}/bots`} className="btn btn-primary">
              Create Your First Bot
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bots.slice(0, 5).map((bot) => (
              <Link
                key={bot._id}
                to={`/bots/${bot._id}`}
                className="block p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bot.isActive ? 'bg-green-100' : 'bg-gray-100'}`}>
                      <Bot className={`w-6 h-6 ${bot.isActive ? 'text-green-600' : 'text-gray-600'}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{bot.name}</h3>
                      <p className="text-sm text-gray-600">{bot.description || 'No description'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">{bot.totalConversations || 0} conversations</p>
                    <p className="text-sm text-gray-600">{bot.totalMessages || 0} messages</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
