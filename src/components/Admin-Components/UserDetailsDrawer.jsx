import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import moment from 'moment';
import { useState } from 'react';
import { FaChevronLeft, FaChevronRight, FaTimes } from 'react-icons/fa';

const UserDetailsDrawer = ({ isOpen, onClose, user }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const reportsPerPage = 4;

  if (!user) return null;

  const getStatusBadge = (status) => {
    if (status === 'active') {
      return <span className="px-3 py-1 text-sm rounded-full bg-green-500/10 text-green-500 border border-green-500/20">active</span>;
    }
    return <span className="px-3 py-1 text-sm rounded-full bg-red-500/10 text-red-500 border border-red-500/20">suspended</span>;
  };

  const getReportStatusBadge = (status) => {
    if (status === 'active') {
      return <span className="px-2 py-1 rounded text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20">active</span>;
    } else if (status === 'resolved' || status === 'claimed') {
      return <span className="px-2 py-1 rounded text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">{status}</span>;
    } else {
      return <span className="px-2 py-1 rounded text-xs font-medium bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">{status}</span>;
    }
  };

  const totalReports = user.reports?.details.length || 0;
  const totalPages = Math.ceil(totalReports / reportsPerPage);
  const indexOfLastReport = currentPage * reportsPerPage;
  const indexOfFirstReport = indexOfLastReport - reportsPerPage;
  const currentReports = user.reports?.details.slice(indexOfFirstReport, indexOfLastReport) || [];

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      <DrawerContent className="bg-gray-800 border-gray-700 h-[95vh] max-h-[95vh]">
        <div className="p-6 h-full overflow-y-auto">
          <DrawerHeader className="flex items-center justify-between mb-6">
            <DrawerTitle className="text-white text-3xl">User Details</DrawerTitle>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white p-2 hover:bg-gray-700 rounded-lg"
            >
              <FaTimes className="text-xl" />
            </button>
          </DrawerHeader>
          
          <div className="space-y-8">
            <div className="flex items-start gap-6 p-6 bg-gray-900 rounded-2xl">
              <div className="flex-shrink-0">
                {user.userImage ? (
                  <img 
                    src={`${import.meta.env.VITE_SERVER_URL}/${user.userImage}`} 
                    alt={user.userName}
                    className="h-32 w-32 rounded-full object-cover border-2 border-blue-500/30"
                  />
                ) : (
                  <div className="h-32 w-32 rounded-full bg-blue-500/20 flex items-center justify-center text-4xl text-blue-400 font-semibold border-2 border-blue-500/30">
                    {user.userName?.charAt(0) || 'U'}
                  </div>
                )}
              </div>
              <div className="flex-1 grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <p className="text-sm text-gray-400">Full Name</p>
                  <p className="text-white font-medium text-xl">{user.userName}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-400">Email</p>
                  <p className="text-white font-medium text-lg break-all">{user.email}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-400">Phone Number</p>
                  <p className="text-white font-medium text-lg">{user.phoneNumber || 'Not provided'}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-400">Address</p>
                  <p className="text-white font-medium text-lg">{user.address || 'Not provided'}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-400">Account Status</p>
                  <div className="mt-1">{getStatusBadge(user.status)}</div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-400">Reward Points</p>
                  <p className="text-white font-medium text-2xl">{user.rewardPoints || 0}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-400">Joined Date</p>
                  <p className="text-white font-medium text-lg">
                    {moment(user.createdAt).format('MMMM D, YYYY')}
                  </p>
                </div>
                <div className="space-y-2 col-span-2">
                  <p className="text-sm text-gray-400">User ID</p>
                  <p className="text-white font-medium text-sm break-all bg-gray-800 p-3 rounded-lg">{user.userId}</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-900 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-white text-xl font-semibold">User Reports ({totalReports})</h3>
                {totalReports > reportsPerPage && (
                  <div className="flex items-center gap-4">
                    <span className="text-gray-400 text-sm">
                      Page {currentPage} of {totalPages}
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={handlePrevPage}
                        disabled={currentPage === 1}
                        className={`p-2 rounded-lg ${currentPage === 1 ? 'bg-gray-800 text-gray-600 cursor-not-allowed' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                      >
                        <FaChevronLeft />
                      </button>
                      <button
                        onClick={handleNextPage}
                        disabled={currentPage === totalPages}
                        className={`p-2 rounded-lg ${currentPage === totalPages ? 'bg-gray-800 text-gray-600 cursor-not-allowed' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                      >
                        <FaChevronRight />
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              {totalReports > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full divide-y divide-gray-700">
                    <thead>
                      <tr className="bg-gray-800">
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Type</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Title & Description</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Category</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Created</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                      {currentReports.map((report) => (
                        <tr key={report._id} className="hover:bg-gray-800">
                          <td className="px-4 py-3">
                            <span className={`px-3 py-1.5 rounded-md text-sm font-medium ${
                              report.type === 'lost' 
                                ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                                : 'bg-green-500/10 text-green-400 border border-green-500/20'
                            }`}>
                              {report.type.charAt(0).toUpperCase() + report.type.slice(1)}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm font-medium text-white mb-1">{report.title}</div>
                            <div className="text-xs text-gray-400 break-words max-w-[300px]">{report.description}</div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm text-gray-300 capitalize">{report.category}</span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm text-gray-300">
                              {moment(report.date).format('MMM D, YYYY')}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            {getReportStatusBadge(report.status)}
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-xs text-gray-400">
                              {moment(report.createdAt).fromNow()}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-400">No reports found for this user</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default UserDetailsDrawer;