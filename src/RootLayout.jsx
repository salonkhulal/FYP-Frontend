import React,{useEffect} from 'react'
import { Outlet } from 'react-router'
import { useAppStore } from './store'
import AppSkeleton from './components/Skeleton'

const RootLayout = () => {
  const {user,fetchUser,loading,reports,fetchAllReports,reportLoading,userLoading,users,fetchAllUsers,notifications,fetchAllNotifications,
    matches,fetchAllMatches
  }=useAppStore();
  //  console.log("userData",users);
  // console.log(reports);
  // console.log("notifications in rootlayout",notifications);
  // console.log("matches in rootlayout",matches);

  useEffect(()=>{
    if(!user){
      fetchUser()
    }
    if(reports?.length===0){
      fetchAllReports()
    }
    if(users?.length===0){
      fetchAllUsers()
    }
    if(notifications?.length===0){
      fetchAllNotifications()
    }
    if(matches?.length===0){
      fetchAllMatches()
    }
  },[]);
  
  
  if(loading || reportLoading || userLoading) return <AppSkeleton/>
  return (
    <div>
      <Outlet />
    </div>
  )
}

export default  RootLayout;
