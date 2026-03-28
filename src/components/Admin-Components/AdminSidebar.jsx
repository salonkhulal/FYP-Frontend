import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAppStore } from '@/store';
import moment from 'moment';
import { useEffect, useRef, useState } from 'react';
import { FaBars, FaBell, FaBoxOpen, FaSearch, FaSignOutAlt, FaTachometerAlt, FaTimes, FaTrash, FaUsers } from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router';

const AdminSidebar = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, user, notifications, deleteAllNotifications, deleteSingleNotification, markAllAsRead,logout } = useAppStore();
  const notificationsRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <FaTachometerAlt />, path: '/dashboard' },
    { id: 'users', label: 'Users', icon: <FaUsers />, path: '/dashboard/users' },
    { id: 'lost', label: 'Lost Reports', icon: <FaBoxOpen />, path: '/dashboard/lost-reports' },
    { id: 'found', label: 'Found Reports', icon: <FaSearch />, path: '/dashboard/found-reports' }, 
  ];

  const handleLogout =async () => {
    await logout(navigate);
    navigate('/login');
  };

  const getActiveItem = () => {
    const currentPath = location.pathname;
    if (currentPath === '/dashboard') return 'dashboard';
    if (currentPath.startsWith('/dashboard/users')) return 'users';
    if (currentPath.startsWith('/dashboard/lost-reports')) return 'lost';
    if (currentPath.startsWith('/dashboard/found-reports')) return 'found';
    return 'dashboard';
  };

  const handleNotificationClick = async() => {
    setShowNotifications(!showNotifications);
    await markAllAsRead();
  };

  const handleViewAllNotifications = async () => {
    setShowNotifications(false);
    setIsDialogOpen(true);
  };

  const handleDeleteNotification = async (notificationId, e) => {
    e.stopPropagation();
    await deleteSingleNotification(notificationId);
  };

  const handleClearAllNotifications = async () => {
    await deleteAllNotifications();
    setShowNotifications(false);
  };

  const activeItem = getActiveItem();

  const getInitials = (name) => {
    if (!name) return 'AD';
    return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
  };

  const userNotifications = notifications?.filter(notification => 
    notification.userId?._id === user?._id || notification.userId === user?._id
  ) || [];

  const unreadCount = userNotifications?.filter(n => !n.read)?.length || 0;

  return (
    <>
      <div className={`fixed left-0 top-0 h-screen ${isSidebarOpen ? 'w-64' : 'w-20'} bg-gray-900 text-white transition-all duration-300 flex flex-col border-r border-gray-800 z-50`}>
        <div className="flex items-center justify-between p-5 border-b border-gray-800">
          <div className={`flex items-center ${!isSidebarOpen && 'justify-center w-full'}`}>
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center shadow-lg">
              <span className="text-xl font-bold">SF</span>
            </div>
            {isSidebarOpen && (
              <div className="ml-3">
                <h1 className="text-xl font-bold">SmartFinder</h1>
                <p className="text-xs text-gray-400">Admin Panel</p>
              </div>
            )}
          </div>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="text-gray-400 hover:text-white p-1 hover:bg-gray-800 rounded-lg transition-colors"
          >
            {isSidebarOpen ? <FaTimes size={18} /> : <FaBars size={18} />}
          </button>
        </div>

        <div className="p-4 border-b border-gray-800">
          <div className={`flex items-center ${!isSidebarOpen && 'justify-center'}`} ref={notificationsRef}>
            <div className="relative">
              <button 
                onClick={handleNotificationClick}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors relative"
              >
                <FaBell className="text-lg text-gray-300" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>
              
              {showNotifications && (
                <div className="absolute top-12 left-0 w-80 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50">
                  <div className="p-4 border-b border-gray-700">
                    <div className="flex items-center justify-between">
                      <h3 className="text-white font-semibold">Notifications</h3>
                      <span className="text-xs text-gray-400">{userNotifications.length} total</span>
                    </div>
                  </div>
                  
                  <div className="max-h-96 overflow-y-auto">
                    {userNotifications.length > 0 ? (
                      <>
                        {userNotifications.slice(0, 5).map((notification) => (
                          <div key={notification._id} className={`p-4 border-b border-gray-700 hover:bg-gray-750 ${!notification.read ? 'bg-blue-500/5' : ''}`}>
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className="text-sm font-medium text-white mb-1">{notification.title}</h4>
                                <p className="text-xs text-gray-300 mb-2">{notification.content}</p>
                                <div className="flex items-center justify-between">
                                  <span className="text-xs text-gray-400">
                                    {moment(notification.createdAt).fromNow()}
                                  </span>
                                  <button 
                                    onClick={(e) => handleDeleteNotification(notification._id, e)}
                                    className="text-red-400 hover:text-red-300 text-xs"
                                  >
                                    <FaTrash size={12} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                        {userNotifications.length > 5 && (
                          <div className="p-4">
                            <button
                              onClick={handleViewAllNotifications}
                              className="w-full py-2 text-sm text-blue-400 hover:text-blue-300 hover:bg-gray-750 rounded-lg"
                            >
                              View All Notifications
                            </button>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="p-8 text-center">
                        <p className="text-gray-400">No notifications</p>
                      </div>
                    )}
                  </div>
                  
                  {userNotifications.length > 0 && (
                    <div className="p-4 border-t border-gray-700">
                      <button
                        onClick={handleClearAllNotifications}
                        className="w-full py-2 text-sm text-red-400 hover:text-red-300 hover:bg-gray-750 rounded-lg"
                      >
                        Clear All Notifications
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            {isSidebarOpen && <span className="ml-3 text-sm font-medium text-gray-300">Notifications</span>}
          </div>
        </div>

        <div className="flex-1 p-3 overflow-y-auto">
          <ul className="space-y-1">
            {menuItems.map((item) => (
              <li key={item.id}>
                <Link
                  to={item.path}
                  className={`flex items-center p-3 rounded-lg transition-all duration-200 ${
                    activeItem === item.id
                      ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  } ${!isSidebarOpen && 'justify-center'}`}
                >
                  <span className={`text-lg ${activeItem === item.id ? 'text-white' : 'text-gray-400'}`}>{item.icon}</span>
                  {isSidebarOpen && <span className="ml-3 font-medium">{item.label}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 border-t border-gray-800 bg-gray-900/50">
          <div className={`flex items-center ${!isSidebarOpen && 'justify-center'}`}>
            <div className="relative">
              <Avatar className="h-10 w-10 border-2 border-gray-700">
                <AvatarImage src={user?.userImage} />
                <AvatarFallback className="bg-gradient-to-br from-blue-600 to-blue-800 text-white font-semibold">
                  {getInitials(user?.userName || 'Admin User')}
                </AvatarFallback>
              </Avatar>
            </div>
            
            {isSidebarOpen && user && (
              <div className="ml-3 flex-1">
                <p className="text-sm font-semibold">{user.userName || 'Admin User'}</p>
                <p className="text-xs text-gray-400 break-all">{user.email || 'admin@smartfinder.com'}</p>
              </div>
            )}
            
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className={`h-9 w-9 text-gray-400 hover:text-white hover:bg-gray-800 ${!isSidebarOpen ? 'ml-0' : 'ml-2'}`}
            >
              <FaSignOutAlt size={16} />
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-gray-800 border-gray-700 max-w-2xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="text-white text-2xl flex items-center justify-between">
              <span>All Notifications</span>
              {userNotifications.length > 0 && (
                <button
                  onClick={handleClearAllNotifications}
                  className="text-sm text-red-400 hover:text-red-300 px-3 py-1 hover:bg-red-500/10 rounded-lg"
                >
                  Clear All
                </button>
              )}
            </DialogTitle>
          </DialogHeader>
          
          <div className="overflow-y-auto max-h-[60vh]">
            {userNotifications.length > 0 ? (
              <div className="space-y-3">
                {userNotifications.map((notification) => (
                  <div key={notification._id} className={`p-4 rounded-lg border ${!notification.read ? 'border-blue-500/20 bg-blue-500/5' : 'border-gray-700 bg-gray-900'}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-base font-medium text-white">{notification.title}</h4>
                          <button 
                            onClick={(e) => handleDeleteNotification(notification._id,e)}
                            className="text-red-400 hover:text-red-300 ml-2"
                          >
                            <FaTrash size={14} />
                          </button>
                        </div>
                        <p className="text-sm text-gray-300 mb-3">{notification.content}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-400">
                            {moment(notification.createdAt).format('MMM D, YYYY h:mm A')}
                          </span>
                          {notification.relatedTo && (
                            <span className="text-xs text-blue-400">
                              Related to: {notification.relatedTo.userName || 'Unknown'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center">
                <p className="text-gray-400 text-lg">No notifications</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminSidebar;