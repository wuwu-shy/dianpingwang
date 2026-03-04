import { Outlet } from 'react-router-dom'
import MobileNav from '@/components/MobileNav'

export default function RootLayout() {
  return (
    <div className="min-h-screen">
      <Outlet />
      <MobileNav />
    </div>
  )
}
