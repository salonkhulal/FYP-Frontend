import { Outlet } from 'react-router'
import ClientNavbar from '../../components/Client-Components/ClientNavbar'
import Footer from '@/components/Client-Components/ClientFooter'

const Landing = () => {
  return (
    <div>
      <ClientNavbar/>
      <Outlet/>
      <Footer/>
    </div>
  )
}

export default Landing
