import { useState, useEffect } from 'react';
import { useAppStore } from '@/store';
import { FaSearch, FaEye, FaTrash, FaBan, FaCheckCircle } from 'react-icons/fa';
import UserDetailsDrawer from '@/components/Admin-Components/UserDetailsDrawer';
import moment from 'moment';
import { axiosInstance } from '@/services/axiosService';
import { DELETE_USER_BY_ID, UPDATE_USER_STATUS } from '@/routes/backend_endpoints';
import { toast } from 'sonner';

const AllUsers = () => {
  const { users, reports, userLoading, fetchAllUsers } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    if (users) {
      let result = users.filter(user => !user.userRole?.includes('admin'));

      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        result = result.filter(user => 
          user.userName?.toLowerCase().includes(term) ||
          user.email?.toLowerCase().includes(term)
        );
      }

      if (statusFilter !== 'all') {
        result = result.filter(user => user.status === statusFilter);
      }

      setFilteredUsers(result);
    }
  }, [users, searchTerm, statusFilter]);

  const getUserReports = (userId) => {
    if (!reports) return { lost: 0, found: 0, details: [] };
    
    const userReports = reports.filter(report => report.reportedBy?._id === userId || report.reportedBy === userId);
    const lostReports = userReports.filter(report => report.type === 'lost');
    const foundReports = userReports.filter(report => report.type === 'found');
    
    return {
      lost: lostReports.length,
      found: foundReports.length,
      details: userReports
    };
  };

  const handleUserStatus = async (Id, status) => {
    try {
      const response = await axiosInstance.patch(`${UPDATE_USER_STATUS}/${Id}`, { status }, { withCredentials: true });
      if (response.status === 200) {
        await fetchAllUsers();
        toast.success(response?.data?.message || "User status updated successfully.");
      }
    } catch (error) {
      console.log("User status update error:", error);
      toast.error(error?.response?.data?.message || "Failed to update user status.");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    
    try {
      const response = await axiosInstance.delete(`${DELETE_USER_BY_ID}/${userId}`, { withCredentials: true });
      if (response.status === 200) {
        await fetchAllUsers();
        toast.success(response?.data?.message || "User deleted successfully.");
      }
    } catch (error) {
      console.log("Delete user error:", error);
      toast.error(error?.response?.data?.message || "Failed to delete user.");
    }
  };

  const handleViewUser = (user) => {
    const userReports = getUserReports(user._id);
    setSelectedUser({ ...user, reports: userReports });
    setIsDrawerOpen(true);
  };

  const stats = {
    all: users?.filter(user => !user.userRole?.includes('admin')).length || 0,
    active: users?.filter(user => user.status === 'active' && !user.userRole?.includes('admin')).length || 0,
    suspended: users?.filter(user => user.status === 'suspended' && !user.userRole?.includes('admin')).length || 0,
  };

  const getStatusBadge = (status) => {
    if (status === 'active') {
      return <span className="px-3 py-1 text-sm rounded-full bg-green-500/10 text-green-500 border border-green-500/20">active</span>;
    }
    return <span className="px-3 py-1 text-sm rounded-full bg-red-500/10 text-red-500 border border-red-500/20">suspended</span>;
  };

  if (userLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">User Management</h1>
          <p className="text-gray-400">Manage user accounts and permissions</p>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-sm overflow-hidden mb-8">
          <div className="p-6 border-b border-gray-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search users by name or email..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-4 py-2 rounded-lg ${statusFilter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                >
                  All ({stats.all})
                </button>
                <button
                  onClick={() => setStatusFilter('active')}
                  className={`px-4 py-2 rounded-lg ${statusFilter === 'active' ? 'bg-green-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                >
                  Active ({stats.active})
                </button>
                <button
                  onClick={() => setStatusFilter('suspended')}
                  className={`px-4 py-2 rounded-lg ${statusFilter === 'suspended' ? 'bg-red-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                >
                  Suspended ({stats.suspended})
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
              <thead>
                <tr className="bg-gray-800">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider border-b border-gray-700">USER</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider border-b border-gray-700">CONTACT</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider border-b border-gray-700">JOINED</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider border-b border-gray-700">REPORTS</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider border-b border-gray-700">POINTS</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider border-b border-gray-700">STATUS</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider border-b border-gray-700">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="bg-gray-800 divide-y divide-gray-700">
                {filteredUsers.map((user, index) => {
                  const userReports = getUserReports(user._id);
                  return (
                    <tr key={user._id} className="hover:bg-gray-750">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="h-10 w-10 flex-shrink-0">
                            {user.userImage ? (
                              <img 
                                src={`${import.meta.env.VITE_SERVER_URL}/${user.userImage}`} 
                                alt={user.userName}
                                className="h-10 w-10 rounded-full object-cover border border-blue-500/30"
                              />
                            ) : (
                              <div className="h-10 w-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-semibold border border-blue-500/30">
                                {user.userName?.charAt(0) || 'U'}
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-white">{user.userName || 'Unknown'}</div>
                            <div className="text-sm text-gray-400">ID: {index + 1}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-white">{user.email || 'N/A'}</div>
                        <div className="text-sm text-gray-400">{user.phoneNumber || '+1 (555) XXX-XXXX'}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">
                        {user.createdAt ? moment(user.createdAt).format('MMM DD, YYYY') : 'N/A'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
                            ☐ {userReports.lost}
                          </span>
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20">
                            ☐ {userReports.found}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          {user.rewardPoints || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(user.status || 'active')}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => handleViewUser(user)}
                            className="text-blue-400 hover:text-blue-300 p-2 hover:bg-blue-500/10 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <FaEye />
                          </button>
                          {user.status === 'active' ? (
                            <button 
                              onClick={() => handleUserStatus(user?._id, "suspended")}
                              className="text-yellow-400 hover:text-yellow-300 p-2 hover:bg-yellow-500/10 rounded-lg transition-colors"
                              title="Ban User"
                            >
                              <FaBan />
                            </button>
                          ) : (
                            <button 
                              onClick={() => handleUserStatus(user?._id, "active")}
                              className="text-green-400 hover:text-green-300 p-2 hover:bg-green-500/10 rounded-lg transition-colors"
                              title="Unban User"
                            >
                              <FaCheckCircle />
                            </button>
                          )}
                          <button 
                            onClick={() => handleDeleteUser(user._id)}
                            className="text-red-400 hover:text-red-300 p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                            title="Delete User"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <div className="text-gray-500">No users found</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <UserDetailsDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        user={selectedUser}
      />
    </>
  );
};

export default AllUsers;