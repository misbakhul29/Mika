import { useAuthStore } from '../store/authStore'

export default function Header() {
  const { user } = useAuthStore()

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            Welcome back, {user?.name}!
          </h2>
          <p className="text-sm text-gray-500">{user?.company}</p>
        </div>
      </div>
    </header>
  )
}
