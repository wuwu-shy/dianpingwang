import { RouterProvider } from 'react-router-dom'
import router from '@/router'
import { useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { getAuthToken, setAuthToken } from '@/utils/api'

export default function App() {
  const { login, logout } = useAuthStore()

  useEffect(() => {
    const token = getAuthToken()
    if (token) {
      // 验证token有效性，这里简化处理
      // 实际项目中应该调用后端验证接口
      const user = localStorage.getItem('user')
      if (user) {
        login(JSON.parse(user), token)
      } else {
        setAuthToken(null)
        logout()
      }
    }
  }, [login, logout])

  return (
    <div className="min-h-screen">
      <RouterProvider router={router} />
    </div>
  )
}
