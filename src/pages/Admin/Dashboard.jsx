import AdminSidebar from '@/components/Admin-Components/AdminSidebar'
import React from 'react'
import { Outlet } from 'react-router'

const Dashboard = () => {
  return (
    <div className='flex min-h-screen bg-gray-950'>
      <AdminSidebar/>
      <div className='flex-1 ml-20 lg:ml-64'>
        <div className='overflow-y-auto h-screen'>
          <Outlet/>
        </div>
      </div>
    </div>
  )
}

export default Dashboard