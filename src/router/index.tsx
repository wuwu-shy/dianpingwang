import { createBrowserRouter } from 'react-router-dom'
import Home from '@/pages/Home'
import Search from '@/pages/Search'
import MerchantDetail from '@/pages/MerchantDetail'
import WriteReview from '@/pages/WriteReview'
import Profile from '@/pages/Profile'
import MyReviews from '@/pages/MyReviews'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import RootLayout from '@/layouts/RootLayout'
import AdminLayout from '@/layouts/AdminLayout'
import Dashboard from '@/pages/admin/Dashboard'
import MerchantList from '@/pages/admin/MerchantList'
import MerchantForm from '@/pages/admin/MerchantForm'
import CategoryRelations from '@/pages/admin/CategoryRelations'
import RequireAdmin from '@/components/RequireAdmin'

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'search', element: <Search /> },
      { path: 'merchant/:id', element: <MerchantDetail /> },
      { path: 'write-review/:merchantId', element: <WriteReview /> },
      { path: 'profile', element: <Profile /> },
      { path: 'my-reviews', element: <MyReviews /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
    ]
  },
  {
    path: '/admin',
    element: (
      <RequireAdmin>
        <AdminLayout />
      </RequireAdmin>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'merchants', element: <MerchantList /> },
      { path: 'relations', element: <CategoryRelations /> },
      { path: 'merchants/new', element: <MerchantForm /> },
      { path: 'merchants/:id/edit', element: <MerchantForm /> },
    ]
  }
])

export default router
