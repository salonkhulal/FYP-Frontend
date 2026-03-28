import ChangePasswordDialog from '@/components/Client-Components/ChangePasswordDialog';
import ProfileDialog from '@/components/Client-Components/UpdateProfileDialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@/components/ui/tabs';
import { useAppStore } from '@/store';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { AiOutlineInfoCircle } from 'react-icons/ai';
import { BsPatchCheckFill } from 'react-icons/bs';
import { FaCamera, FaGift, FaHistory, FaKey, FaMapMarkerAlt, FaMedal, FaThumbsUp, FaTrash, FaUser } from 'react-icons/fa';
import { FiCalendar, FiEdit, FiEye, FiMapPin, FiMessageSquare, FiUserCheck } from 'react-icons/fi';
import { useNavigate } from 'react-router';

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('lost');
  const { user, reports, fetchAllReports, removeReportById, updateProfilePicture, removeProfilePicture,
    matches, fetchAllMatches, deleteSingleMatch } = useAppStore();
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
  const [isChangePasswordDialogOpen, setIsChangePasswordDialogOpen] = useState(false);
  const [lostCurrentPage, setLostCurrentPage] = useState(1);
  const [foundCurrentPage, setFoundCurrentPage] = useState(1);
  const [matchesCurrentPage, setMatchesCurrentPage] = useState(1);
  const [userMatches, setUserMatches] = useState([]);
  const navigate = useNavigate();
  const itemsPerPage = 4;

  useEffect(() => {
    if (user) {
      fetchAllMatches();
    }
  }, [user, fetchAllMatches]);

  useEffect(() => {
    if (matches && user) {
      const userRelatedMatches = matches?.filter(match => 
        match?.lostItem?.reportedBy === user?._id || 
        match?.foundItem?.reportedBy === user?._id
      ) || [];
      setUserMatches(userRelatedMatches);
      setMatchesCurrentPage(1);
    }
  }, [matches, user]);

  if (!user) {
    return (
      <div className="relative min-h-screen bg-gray-900">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/authbg.jpg')" }}
        />
        <div className="absolute inset-0 bg-black/70" />
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center text-white">
            <p>Loading user profile...</p>
          </div>
        </div>
      </div>
    );
  }

  const userReports = reports?.filter(report => report?.reportedBy?._id === user?._id) || [];
  const lostReports = userReports.filter(report => report?.type === 'lost');
  const foundReports = userReports.filter(report => report?.type === 'found');
  const recentReports = [...userReports].sort((a, b) => new Date(b?.createdAt) - new Date(a?.createdAt)).slice(0, 2);

  const stats = {
    rewardPoints: user?.rewardPoints || 0,
    itemsLost: lostReports?.length || 0,
    itemsFound: foundReports?.length || 0,
    successfulMatches: userMatches?.length || 0
  };

  const achievements = [];
  if (stats.itemsFound >= 5) {
    achievements.push({
      id: 1,
      title: "Helper Hero",
      description: "Found 5+ items",
      points: "+200 pts",
      icon: <FaMedal className="text-yellow-500 text-xl" />
    });
  } else {
    achievements.push({
      id: 1,
      title: "New Explorer",
      description: "Start finding items to earn rewards",
      points: "+0 pts",
      icon: <FaGift className="text-green-400 text-xl" />
    });
  }

  const formatDate = (dateString) => {
    return moment(dateString).format('MMM D, YYYY');
  };

  const formatDateTime = (dateString) => {
    return moment(dateString).format('MMM D, YYYY h:mm A');
  };

  const formatMemberSince = (dateString) => {
    return moment(dateString).format('MMMM YYYY');
  };

  const handleDeleteReport = async (reportId) => {
    await removeReportById(reportId);
  };

  const handleViewReport = (reportId) => {
    navigate(`/item-details/${reportId}`);
  };

  const handleDeleteMatch = async (matchId) => {
    await deleteSingleMatch(matchId);
    fetchAllMatches();
  };

  const handleViewMatch = (match) => {
    if (match?.lostItem?.reportedBy === user?._id && match?.foundItem?._id) {
      navigate(`/item-details/${match?.foundItem?._id}`);
    } else if (match?.lostItem?._id) {
      navigate(`/item-details/${match?.lostItem?._id}`);
    }
  };

  const renderReportItem = (report) => {
    return (
      <div key={report?._id} className="flex items-center p-4 bg-gray-800 rounded-lg border border-gray-700 shadow-sm hover:bg-gray-750 transition-colors">
        {report?.images && report?.images?.length > 0 ? (
          <div className="w-16 h-16 rounded-lg overflow-hidden">
            <img 
              src={`${import.meta.env.VITE_SERVER_URL}/${report?.images[0]}`} 
              alt={report?.title}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-16 h-16 rounded-lg bg-gray-700 flex items-center justify-center">
            <FaUser className="text-gray-400 w-8 h-8" />
          </div>
        )}
        <div className="flex-1 ml-4">
          <h3 className="font-semibold text-white">{report?.title}</h3>
          <p className="text-sm text-gray-400 mt-1 truncate">{report?.description}</p>
          <div className="flex items-center text-xs text-gray-400 mt-2">
            <FiCalendar className="mr-1" /> {formatDate(report?.date)}
            <span className="mx-2">•</span>
            <FiMapPin className="mr-1" /> {report?.location?.address || 'Location not specified'}
          </div>
          <div className="mt-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              report?.status === 'resolved' 
                ? 'bg-green-600 text-green-100' 
                : 'bg-yellow-600 text-yellow-100'
            }`}>
              {report?.status === 'active' ? 'Active' : report?.status === 'resolved' ? 'Resolved' : report?.status}
            </span>
            <span className="ml-2 px-2 py-1 rounded-full text-xs font-medium bg-gray-700 text-gray-300">
              {report?.category}
            </span>
          </div>
        </div>
        <div className="flex gap-2 ml-4">
          <Button 
            onClick={() => handleViewReport(report?._id)}
            className="bg-blue-600 hover:bg-blue-700 p-2 h-8 w-8"
            size="sm"
          >
            <FiEye className="h-4 w-4" />
          </Button>
          <Button 
            onClick={() => handleDeleteReport(report?._id)}
            className="bg-red-600 hover:bg-red-700 p-2 h-8 w-8"
            size="sm"
          >
            <FaTrash className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  const renderMatchItem = (match) => {
    if (!match?.lostItem || !match?.foundItem) {
      return null;
    }

    const isUserLost = match?.lostItem?.reportedBy === user?._id;
    const matchedItem = isUserLost ? match?.foundItem : match?.lostItem;
    const userItem = isUserLost ? match?.lostItem : match?.foundItem;
    const confidencePercentage = match?.confidence ? (match?.confidence * 100).toFixed(1) : '0';

    return (
      <div key={match?._id} className="p-4 bg-gray-800 rounded-lg border border-gray-700 shadow-sm hover:bg-gray-750 transition-colors">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center">
              <h3 className="font-semibold text-white text-lg">
                {isUserLost ? 'Your Lost Item Matched!' : 'Your Found Item Matched!'}
              </h3>
              <span className="ml-2 px-2 py-1 rounded-full text-xs font-medium bg-purple-600 text-white">
                {confidencePercentage}% Match
              </span>
            </div>
            <p className="text-sm text-gray-400 mt-1">
              Your {isUserLost ? 'lost' : 'found'} item <span className="text-white font-medium">"{userItem?.title}"</span> 
              was matched with a {isUserLost ? 'found' : 'lost'} item
            </p>
          </div>
          <div className="text-xs text-gray-400">
            {match?.createdAt ? formatDateTime(match?.createdAt) : 'Recently'}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
          <div className="p-3 bg-gray-900 rounded-lg">
            <div className="flex items-center mb-2">
              <div className={`w-3 h-3 rounded-full mr-2 ${isUserLost ? 'bg-red-500' : 'bg-green-500'}`}></div>
              <h4 className="font-medium text-white">Your Item</h4>
            </div>
            <p className="text-white">{userItem?.title || 'No title'}</p>
            <p className="text-sm text-gray-400 truncate">{userItem?.description || 'No description'}</p>
            <div className="flex items-center text-xs text-gray-400 mt-2">
              <FiMapPin className="mr-1" /> {userItem?.location?.address || 'Location not specified'}
            </div>
          </div>

          <div className="p-3 bg-gray-900 rounded-lg">
            <div className="flex items-center mb-2">
              <div className={`w-3 h-3 rounded-full mr-2 ${isUserLost ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <h4 className="font-medium text-white">Matched Item</h4>
            </div>
            <p className="text-white">{matchedItem?.title || 'No title'}</p>
            <p className="text-sm text-gray-400 truncate">{matchedItem?.description || 'No description'}</p>
            <div className="flex items-center text-xs text-gray-400 mt-2">
              <FiMapPin className="mr-1" /> {matchedItem?.location?.address || 'Location not specified'}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button 
            onClick={() => handleViewMatch(match)}
            className="bg-blue-600 hover:bg-blue-700"
            size="sm"
          >
            <FiEye className="mr-2 h-4 w-4" />
            View {isUserLost ? 'Found Item' : 'Lost Item'}
          </Button>
          <Button 
            onClick={() => handleDeleteMatch(match?._id)}
            className="bg-red-600 hover:bg-red-700"
            size="sm"
          >
            <FaTrash className="mr-2 h-4 w-4" />
            Remove Match
          </Button>
        </div>
      </div>
    );
  };

  const renderReports = (reportsArray, type, currentPage, setCurrentPage) => {
    if (!reportsArray || reportsArray.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-gray-400">
          <AiOutlineInfoCircle className="text-4xl mb-4" />
          <p className="text-lg">No {type} items yet.</p>
        </div>
      );
    }

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = reportsArray.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(reportsArray.length / itemsPerPage);

    return (
      <div>
        <div className="space-y-4">
          {currentItems.map(renderReportItem)}
        </div>
        
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <Button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
            >
              ←
            </Button>
            
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              
              return (
                <Button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  variant={currentPage === pageNum ? "default" : "outline"}
                  size="sm"
                  className="h-8 w-8 p-0"
                >
                  {pageNum}
                </Button>
              );
            })}
            
            <Button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
            >
              →
            </Button>
            
            <span className="text-sm text-gray-400 ml-2">
              Page {currentPage} of {totalPages}
            </span>
          </div>
        )}
      </div>
    );
  };

  const renderMatches = () => {
    if (!userMatches || userMatches.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-gray-400">
          <AiOutlineInfoCircle className="text-4xl mb-4" />
          <p className="text-lg">No matches yet.</p>
          <p className="text-sm text-gray-500 mt-2">When your items get matched, they'll appear here.</p>
        </div>
      );
    }

    const indexOfLastMatch = matchesCurrentPage * itemsPerPage;
    const indexOfFirstMatch = indexOfLastMatch - itemsPerPage;
    const currentMatches = userMatches.slice(indexOfFirstMatch, indexOfLastMatch);
    const totalPages = Math.ceil(userMatches.length / itemsPerPage);

    return (
      <div>
        <div className="space-y-4">
          {currentMatches.map(renderMatchItem).filter(Boolean)}
        </div>
        
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <Button
              onClick={() => setMatchesCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={matchesCurrentPage === 1}
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
            >
              ←
            </Button>
            
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (matchesCurrentPage <= 3) {
                pageNum = i + 1;
              } else if (matchesCurrentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = matchesCurrentPage - 2 + i;
              }
              
              return (
                <Button
                  key={pageNum}
                  onClick={() => setMatchesCurrentPage(pageNum)}
                  variant={matchesCurrentPage === pageNum ? "default" : "outline"}
                  size="sm"
                  className="h-8 w-8 p-0"
                >
                  {pageNum}
                </Button>
              );
            })}
            
            <Button
              onClick={() => setMatchesCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={matchesCurrentPage === totalPages}
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
            >
              →
            </Button>
            
            <span className="text-sm text-gray-400 ml-2">
              Page {matchesCurrentPage} of {totalPages}
            </span>
          </div>
        )}
      </div>
    );
  };

  const renderActivity = () => {
    if (!recentReports || recentReports.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-gray-400">
          <AiOutlineInfoCircle className="text-4xl mb-4" />
          <p className="text-lg">No recent activity yet.</p>
        </div>
      );
    }

    return recentReports.map(report => (
      <div key={report?._id} className="flex items-start pb-4 border-b border-gray-700 last:border-0 last:pb-0">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
          report?.type === 'found' ? 'bg-green-600' : 'bg-red-600'
        }`}>
          {report?.type === 'found' ? <FaThumbsUp className="text-white" /> : <FaUser className="text-white" />}
        </div>
        <div className="flex-1">
          <h3 className="font-medium text-white">{report?.type === 'found' ? 'Found' : 'Lost'}: {report?.title}</h3>
          <div className="flex items-center text-sm text-gray-400 mt-1">
            <FaMapMarkerAlt className="mr-1" /> {report?.location?.address || 'Location not specified'}
            <span className="mx-2">•</span>
            <FiCalendar className="mr-1" /> {formatDateTime(report?.createdAt)}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className={`px-2 py-1 rounded-full text-xs ${
              report?.status === 'resolved' 
                ? 'bg-green-700 text-green-100' 
                : 'bg-yellow-700 text-yellow-100'
            }`}>
              {report?.status === 'active' ? 'Active' : report?.status === 'resolved' ? 'Resolved' : report?.status}
            </span>
            <Button 
              onClick={() => handleViewReport(report?._id)}
              size="sm"
              variant="outline"
              className="h-6 text-xs border-gray-600 text-black hover:bg-gray-700 hover:text-white"
            >
              View
            </Button>
          </div>
        </div>
      </div>
    ));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      updateProfilePicture(file);
    }
  };

  const handleRemoveImage = () => {
    removeProfilePicture();
  };

  const getUserInitials = () => {
    if (!user?.userName) return 'U';
    const nameParts = user.userName.split(' ');
    if (nameParts.length === 1) return nameParts[0].charAt(0).toUpperCase();
    return (nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0)).toUpperCase();
  };

  return (
    <div className="relative min-h-screen bg-gray-900">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/authbg.jpg')" }}
      />
      <div className="absolute inset-0 bg-black/70" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-8 pt-24">
        <div className="bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-700">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center">
              <div className="relative">
                <Avatar className="w-32 h-32 border-4 border-gray-700 shadow-lg">
                  <AvatarImage src={user?.userImage ? `${import.meta.env.VITE_SERVER_URL}/${user?.userImage}` : undefined} alt={user?.userName || 'User'} />
                  <AvatarFallback className="bg-gray-900 text-gray-400 text-4xl">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute bottom-2 right-2 flex gap-2">
                  {user?.userImage ? (
                    <button
                      onClick={handleRemoveImage}
                      className="bg-red-600 hover:bg-red-700 p-2 rounded-full text-white"
                    >
                      <FaTrash />
                    </button>
                  ) : (
                    <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 p-2 rounded-full text-white">
                      <FaCamera />
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleImageUpload}
                      />
                    </label>
                  )}
                </div>
              </div>
              <div className="mt-4 md:mt-0 md:ml-6">
                <div className="flex items-center">
                  <h1 className="text-2xl font-bold text-white">{user?.userName || 'User'}</h1>
                  {user?.isVerified && <BsPatchCheckFill className="text-blue-400 ml-2 text-xl" />}
                </div>
                <div className="flex items-center mt-1 text-gray-400">
                  <FiUserCheck className="mr-1" />
                  <span>Member since {user?.createdAt ? formatMemberSince(user?.createdAt) : 'Recently'}</span>
                </div>
                <div className="mt-3 text-gray-300">
                  <p className="flex items-center">
                    <span className="mr-2">📧</span> {user?.email || 'No email provided'}
                  </p>
                  {user?.phoneNumber && (
                    <p className="flex items-center mt-1">
                      <span className="mr-2">📱</span> {user?.phoneNumber}
                    </p>
                  )}
                  {user?.address && (
                    <p className="flex items-center mt-1">
                      <span className="mr-2">🏠</span> {user?.address}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-4 md:mt-0">
              <button
                onClick={() => setIsProfileDialogOpen(true)}
                className="flex items-center bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg transition-all duration-200 text-sm"
              >
                <FiEdit className="mr-2 h-3 w-3" />
                Edit Profile
              </button>
              <button onClick={()=>navigate("/chat")} className="flex items-center bg-green-600 hover:bg-green-700 text-white py-2 px-3 rounded-lg transition-all duration-200 text-sm">
                <FiMessageSquare className="mr-2 h-3 w-3" />
                Chats
              </button>
              <button
                onClick={() => setIsChangePasswordDialogOpen(true)}
                className="flex items-center bg-purple-600 hover:bg-purple-700 text-white py-2 px-3 rounded-lg transition-all duration-200 text-sm"
              >
                <FaKey className="mr-2 h-3 w-3" />
                Change Password
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-800 p-4 rounded-lg shadow-md border border-gray-700 text-center">
            <div className="text-2xl font-bold text-blue-400">{stats.rewardPoints}</div>
            <div className="text-gray-400 text-sm">Reward Points</div>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg shadow-md border border-gray-700 text-center">
            <div className="text-2xl font-bold text-red-400">{stats.itemsLost}</div>
            <div className="text-gray-400 text-sm">Items Lost</div>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg shadow-md border border-gray-700 text-center">
            <div className="text-2xl font-bold text-green-400">{stats.itemsFound}</div>
            <div className="text-gray-400 text-sm">Items Found</div>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg shadow-md border border-gray-700 text-center">
            <div className="text-2xl font-bold text-purple-400">{stats.successfulMatches}</div>
            <div className="text-gray-400 text-sm">Total Matches</div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8 bg-gray-800 rounded-xl border border-gray-700 shadow-lg">
          <TabsList className="bg-gray-900 rounded-t-xl">
            <TabsTrigger value="lost" className="data-[state=active]:text-black text-white cursor-pointer text-sm py-2 px-3">Lost Items ({lostReports?.length || 0})</TabsTrigger>
            <TabsTrigger value="found" className="data-[state=active]:text-black text-white cursor-pointer text-sm py-2 px-3">Found Items ({foundReports?.length || 0})</TabsTrigger>
            <TabsTrigger value="matches" className="data-[state=active]:text-black text-white cursor-pointer text-sm py-2 px-3">Matches ({userMatches?.length || 0})</TabsTrigger>
          </TabsList>
          <TabsContent value="lost" className="p-4">{renderReports(lostReports, 'lost', lostCurrentPage, setLostCurrentPage)}</TabsContent>
          <TabsContent value="found" className="p-4">{renderReports(foundReports, 'found', foundCurrentPage, setFoundCurrentPage)}</TabsContent>
          <TabsContent value="matches" className="p-4">{renderMatches()}</TabsContent>
        </Tabs>

        <div className="bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-700">
          <div className="flex items-center mb-4">
            <FaMedal className="text-yellow-400 mr-2" />
            <h2 className="text-xl font-bold text-white">Rewards & Achievements</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map(ach => (
              <div key={ach.id} className="flex p-4 border border-gray-700 rounded-lg bg-gray-900 hover:bg-gray-850 transition-colors">
                <div className="mr-4">{ach.icon}</div>
                <div>
                  <h3 className="font-semibold text-white">{ach.title}</h3>
                  <p className="text-sm text-gray-400">{ach.description}</p>
                  <span className="inline-block mt-1 text-xs font-medium text-green-400">{ach.points}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700">
          <div className="flex items-center mb-4">
            <FaHistory className="text-blue-400 mr-2" />
            <h2 className="text-xl font-bold text-white">Recent Activity</h2>
          </div>
          <div className="space-y-4">{renderActivity()}</div>
        </div>
      </div>

      <ProfileDialog 
        isOpen={isProfileDialogOpen}
        onClose={() => setIsProfileDialogOpen(false)}
        user={user}
      />
      
      <ChangePasswordDialog
        isOpen={isChangePasswordDialogOpen}
        onClose={() => setIsChangePasswordDialogOpen(false)}
        user={user}
      />
    </div>
  );
};

export default ProfilePage;
