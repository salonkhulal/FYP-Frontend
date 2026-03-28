import { createRoot } from 'react-dom/client'
import './index.css'
import { RouterProvider } from 'react-router';
import router from './routes/index.jsx';
import { Toaster } from './components/ui/sonner';
import SocketProvider from './components/SocketProvider';

createRoot(document.getElementById('root')).render(
  <SocketProvider>
  <RouterProvider router={router} />
 <Toaster
  position="top-right"
  richColors
  closeButton={true}
/>
  </SocketProvider>
)
