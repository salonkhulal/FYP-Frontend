import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useAppStore } from "@/store"
import { motion } from "framer-motion"
import moment from "moment"
import { useEffect, useRef, useState } from "react"
import { BsMenuApp, BsMenuAppFill } from "react-icons/bs"
import {
  FaBell,
  FaChevronDown,
  FaHome,
  FaMapMarkerAlt,
  FaQuestionCircle,
  FaSignOutAlt,
  FaTrash,
  FaUserCircle
} from "react-icons/fa"
import { IoSearchOutline } from "react-icons/io5"
import { useLocation, useNavigate } from "react-router"
import { useClickAway, useWindowScroll } from "react-use"

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false)
  const [showNav, setShowNav] = useState(false)
  const [activePath, setActivePath] = useState("home")
  const [isNavVisible, setIsNavVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)
  const [showProfileDropdown, setShowProfileDropdown] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const navRef = useRef(null)
  const profileRef = useRef(null)
  const notificationsRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()
  const pagePath = location.pathname
  const { user, logout, notifications, markAllAsRead, deleteSingleNotification, deleteAllNotifications } = useAppStore()

  useEffect(() => {
    setActivePath(pagePath)
  }, [pagePath])

  const { y: currentScrollY } = useWindowScroll()

  useClickAway(navRef, () => {
    if (!showNav) return
    setShowNav(false)
  })

  useClickAway(profileRef, () => {
    if (showProfileDropdown) {
      setShowProfileDropdown(false)
    }
  })

  useClickAway(notificationsRef, () => {
    if (showNotifications) {
      setShowNotifications(false)
    }
  })

  useEffect(() => {
    if (currentScrollY === 0) {
      setIsNavVisible(true)
      setScrolled(false)
    } else if (currentScrollY > lastScrollY) {
      setIsNavVisible(false)
    } else if (currentScrollY < lastScrollY) {
      setIsNavVisible(true)
    }

    if (currentScrollY > 0) {
      setScrolled(true)
    }

    setLastScrollY(currentScrollY)
  }, [currentScrollY, lastScrollY])

  const toggleNav = () => {
    setShowNav(!showNav)
  }

  const toggleProfileDropdown = () => {
    setShowProfileDropdown(!showProfileDropdown)
    setShowNotifications(false)
  }

  const handleNotificationClick = async () => {
    setShowNotifications(!showNotifications)
    setShowProfileDropdown(false)
    if (!showNotifications && userNotifications.length > 0) {
      await markAllAsRead()
    }
  }

  const handleViewAllNotifications = () => {
    setShowNotifications(false)
    setIsDialogOpen(true)
  }

  const handleDeleteNotification = async (notificationId, e) => {
    e.stopPropagation()
    await deleteSingleNotification(notificationId)
  }

  const handleClearAllNotifications = async () => {
    await deleteAllNotifications()
    setShowNotifications(false)
  }

  const navItems = [
    { name: "Home", path: "/", icon: <FaHome className="mr-2" /> },
    { name: "Lost Items", path: "/lost", icon: <FaMapMarkerAlt className="mr-2" /> },
    { name: "Found Items", path: "/found", icon: <IoSearchOutline className="mr-2" /> },
    { name: "How It Works", path: "/howitworks", icon: <FaQuestionCircle className="mr-2" /> },
  ]

  const handleNavClick = (path) => {
    navigate(`${path}`)
    setActivePath(path)
    setShowNav(false)
  }

  const handleProfileClick = () => {
    navigate("/profile")
    setShowProfileDropdown(false)
    setShowNav(false)
  }

  const handleLogout = () => {
    logout(navigate)
    setShowProfileDropdown(false)
    setShowNav(false)
  }

  const getUserInitial = () => {
    if (user?.userName) {
      return user.userName.charAt(0).toUpperCase()
    }
    return "U"
  }

  useEffect(() => {
    if (navRef.current) {
      const styles = navRef.current.style
      if (isNavVisible) {
        styles.transform = "translateY(0)"
        styles.opacity = "1"
      } else {
        styles.transform = "translateY(-100px)"
        styles.opacity = "0"
      }
    }
  }, [isNavVisible])

  const userNotifications = notifications?.filter(notification => 
    notification.userId?._id === user?._id || notification.userId === user?._id
  ) || []

  const unreadCount = userNotifications?.filter(n => !n.read)?.length || 0

  return (
    <>
      <motion.div
        ref={navRef}
        className={`flex flex-row fixed justify-between items-center z-50 top-0 w-full h-fit py-4 px-8 md:px-16 lg:px-70 transition-all duration-300
          ${
            scrolled
              ? "backdrop-blur-lg bg-blue-800/75 shadow-2xl border border-blue-700/30"
              : "backdrop-blur-md bg-blue-800/60 border border-blue-700/20"
          }`}
        style={{
          transition: "transform 0.3s ease, opacity 0.3s ease",
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => handleNavClick("/")}
        >
          <div className="p-2 bg-blue-600/80 hover:bg-blue-500/90 rounded-lg transition-all duration-200 backdrop-blur-sm">
            <IoSearchOutline size={28} color="white" />
          </div>
          <h1 className="text-white font-bold text-xl md:text-2xl tracking-tight">SmartFinder</h1>
        </motion.div>

        <ul className="hidden md:flex gap-12 text-white font-medium">
          {navItems.map((item, index) => (
            <motion.div
              key={item.path}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: index * 0.1,
                ease: "easeOut",
              }}
              className="relative"
            >
              <li
                onClick={() => handleNavClick(item.path)}
                className="cursor-pointer hover:text-blue-100 transition-colors duration-150 flex items-center"
              >
                {item.icon}
                {item.name}
              </li>

              {activePath === item.path && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 0.7, ease: "easeInOut" }}
                  className="h-0.5 bg-white rounded-full absolute -bottom-2 left-0"
                />
              )}
            </motion.div>
          ))}
        </ul>

        <div className="hidden md:flex items-center gap-4">
          {user && (
            <div className="relative" ref={notificationsRef}>
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNotificationClick}
                className="p-2 hover:bg-white/10 backdrop-blur-sm rounded-lg transition-all duration-200 cursor-pointer border border-white/10 relative"
              >
                <FaBell className="text-white text-lg" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </motion.button>

              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 top-12 mt-2 w-80 backdrop-blur-lg bg-blue-800/90 rounded-xl shadow-2xl border border-blue-700/30 z-50"
                >
                  <div className="p-4 border-b border-blue-700/30">
                    <div className="flex items-center justify-between">
                      <h3 className="text-white font-semibold">Notifications</h3>
                      <span className="text-xs text-blue-300">{userNotifications.length} total</span>
                    </div>
                  </div>
                  
                  <div className="max-h-96 overflow-y-auto">
                    {userNotifications.length > 0 ? (
                      <>
                        {userNotifications.slice(0, 5).map((notification) => (
                          <div key={notification._id} className={`p-4 border-b border-blue-700/30 hover:bg-blue-700/30 ${!notification.read ? 'bg-blue-600/20' : ''}`}>
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className="text-sm font-medium text-white mb-1">{notification.title}</h4>
                                <p className="text-xs text-blue-100 mb-2">{notification.content}</p>
                                <div className="flex items-center justify-between">
                                  <span className="text-xs text-blue-200">
                                    {moment(notification.createdAt).fromNow()}
                                  </span>
                                  <button 
                                    onClick={(e) => handleDeleteNotification(notification._id, e)}
                                    className="text-red-300 hover:text-red-200 text-xs"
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
                              className="w-full py-2 text-sm text-blue-300 hover:text-blue-200 hover:bg-blue-700/30 rounded-lg"
                            >
                              View All Notifications
                            </button>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="p-8 text-center">
                        <p className="text-blue-200">No notifications</p>
                      </div>
                    )}
                  </div>
                  
                  {userNotifications.length > 0 && (
                    <div className="p-4 border-t border-blue-700/30">
                      <button
                        onClick={handleClearAllNotifications}
                        className="w-full py-2 text-sm text-red-300 hover:text-red-200 hover:bg-red-500/20 rounded-lg"
                      >
                        Clear All Notifications
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          )}

          {user ? (
            <div className="relative" ref={profileRef}>
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleProfileDropdown}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full transition-all duration-200 cursor-pointer border border-white/10"
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage src={`${import.meta.env.VITE_SERVER_URL}/${user?.userImage}`} alt={user?.userName} />
                  <AvatarFallback className="bg-blue-600 text-white">
                    {getUserInitial()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-white font-medium text-sm">
                  {user?.userName || "User"}
                </span>
                <FaChevronDown className="text-white text-xs" />
              </motion.button>

              {showProfileDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 top-12 mt-2 w-48 backdrop-blur-lg bg-blue-800/90 rounded-xl py-2 shadow-2xl border border-blue-700/30 z-50"
                >
                  <button
                    onClick={handleProfileClick}
                    className="w-full text-left px-4 py-3 text-white hover:bg-white/10 transition-colors duration-150 flex items-center cursor-pointer"
                  >
                    <FaUserCircle className="mr-3" />
                    Profile
                  </button>
                  <div className="h-px bg-white/20 my-1"></div>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 text-white hover:bg-white/10 transition-colors duration-150 flex items-center cursor-pointer"
                  >
                    <FaSignOutAlt className="mr-3" />
                    Logout
                  </button>
                </motion.div>
              )}
            </div>
          ) : (
            <motion.button
              onClick={() => navigate("/login")}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="cursor-pointer bg-white/90 backdrop-blur-sm text-blue-800 px-6 py-2 rounded-lg font-semibold hover:bg-white transition-all duration-200 shadow-lg border border-white/20"
            >
              Login
            </motion.button>
          )}
        </div>

        <div className="md:hidden">
          {showNav ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <BsMenuAppFill
                onClick={toggleNav}
                className="text-white text-3xl cursor-pointer hover:text-blue-100 transition-colors"
              />
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <BsMenuApp
                onClick={toggleNav}
                className="text-white text-3xl cursor-pointer hover:text-blue-100 transition-colors"
              />
            </motion.div>
          )}

          {showNav && (
            <motion.nav
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="absolute top-16 right-8 backdrop-blur-lg bg-blue-800/80 rounded-xl py-4 px-4 w-48 shadow-2xl border border-blue-700/30"
            >
              <ul className="flex flex-col gap-4">
                {navItems.map((item, index) => (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: index * 0.05,
                      ease: "easeOut",
                    }}
                    className="relative"
                  >
                    <li
                      onClick={() => handleNavClick(item.path)}
                      className="text-white font-medium cursor-pointer hover:text-blue-100 transition-colors duration-150 flex items-center"
                    >
                      {item.icon}
                      {item.name}
                    </li>

                    {activePath === item.path && (
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 0.4, ease: "easeInOut" }}
                        className="h-0.5 bg-white rounded-full absolute -bottom-2 left-0"
                      />
                    )}
                  </motion.div>
                ))}
              </ul>

              {user && (
                <div className="mt-4 pt-4 border-t border-white/20">
                  <button
                    onClick={handleNotificationClick}
                    className="w-full text-left px-4 py-3 text-white hover:bg-white/10 transition-colors duration-150 flex items-center justify-between cursor-pointer rounded-lg mb-2"
                  >
                    <div className="flex items-center">
                      <FaBell className="mr-3" />
                      Notifications
                    </div>
                    {unreadCount > 0 && (
                      <span className="w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                </div>
              )}

              {user ? (
                <div className="mt-4 pt-4 border-t border-white/20">
                  <button
                    onClick={handleProfileClick}
                    className="w-full text-left px-4 py-3 text-white hover:bg-white/10 transition-colors duration-150 flex items-center cursor-pointer rounded-lg mb-2"
                  >
                    <FaUserCircle className="mr-3" />
                    Profile
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 text-white hover:bg-white/10 transition-colors duration-150 flex items-center cursor-pointer rounded-lg"
                  >
                    <FaSignOutAlt className="mr-3" />
                    Logout
                  </button>
                </div>
              ) : (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.2 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate("/login")}
                  className="w-full mt-4 cursor-pointer bg-white/90 backdrop-blur-sm text-blue-800 px-4 py-2 rounded-lg font-semibold hover:bg-white transition-all duration-200 border border-white/20"
                >
                  Login
                </motion.button>
              )}
            </motion.nav>
          )}
        </div>
      </motion.div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-blue-800/90 backdrop-blur-lg border-blue-700/30 max-w-2xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="text-white text-2xl flex items-center justify-between">
              <span>All Notifications</span>
              {userNotifications.length > 0 && (
                <button
                  onClick={handleClearAllNotifications}
                  className="text-sm text-red-300 hover:text-red-200 px-3 py-1 hover:bg-red-500/20 rounded-lg"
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
                  <div key={notification._id} className={`p-4 rounded-lg border ${!notification.read ? 'border-blue-400/30 bg-blue-600/20' : 'border-blue-700/30 bg-blue-800/40'}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-base font-medium text-white">{notification.title}</h4>
                          <button 
                            onClick={(e) => handleDeleteNotification(notification._id,e)}
                            className="text-red-300 hover:text-red-200 ml-2"
                          >
                            <FaTrash size={14} />
                          </button>
                        </div>
                        <p className="text-sm text-blue-100 mb-3">{notification.content}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-blue-200">
                            {moment(notification.createdAt).format('MMM D, YYYY h:mm A')}
                          </span>
                          {notification.relatedTo && (
                            <span className="text-xs text-blue-300">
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
                <p className="text-blue-200 text-lg">No notifications</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default Navbar