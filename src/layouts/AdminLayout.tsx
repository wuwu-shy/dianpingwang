import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { authAPI } from '@/services/auth'
import { 
  HomeIcon, 
  BuildingStorefrontIcon, 
  ArrowRightOnRectangleIcon,
  ChartBarIcon,
  TagIcon
} from '@heroicons/react/24/outline'

export default function AdminLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    authAPI.logout()
    logout()
    navigate('/')
  }

  const navigation = [
    { name: '控制台', href: '/admin', icon: ChartBarIcon },
    { name: '商户管理', href: '/admin/merchants', icon: BuildingStorefrontIcon },
    { name: '分类关联', href: '/admin/relations', icon: TagIcon },
    { name: '返回前台', href: '/', icon: HomeIcon },
  ]

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col bg-gray-900 text-white">
        <div className="flex items-center justify-center h-16 bg-gray-800">
          <span className="text-xl font-bold">后台管理系统</span>
        </div>
        <div className="flex-1 flex flex-col overflow-y-auto">
          <nav className="flex-1 px-2 py-4 space-y-1">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`${
                    isActive ? 'bg-gray-800 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
                >
                  <item.icon className="mr-3 h-6 w-6 flex-shrink-0" aria-hidden="true" />
                  {item.name}
                </Link>
              )
            })}
          </nav>
          <div className="p-4 border-t border-gray-700">
            <div className="flex items-center mb-4">
              <div className="ml-3">
                <p className="text-sm font-medium text-white">{user?.username}</p>
                <p className="text-xs text-gray-400">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700"
            >
              <ArrowRightOnRectangleIcon className="mr-2 h-4 w-4" />
              退出登录
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow md:hidden">
          <div className="px-4 py-4 flex justify-between items-center">
            <span className="text-lg font-bold text-gray-900">后台管理</span>
            {/* Mobile menu button could go here */}
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
