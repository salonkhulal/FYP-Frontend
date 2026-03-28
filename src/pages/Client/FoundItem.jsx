import React, { useEffect, useState } from 'react';
import { FaClock, FaEnvelope, FaEye, FaMapMarkerAlt, FaPhone, FaPlus, FaSearch } from 'react-icons/fa';
import { useNavigate } from 'react-router';
import { GET_LOST_FOUND_REPORTS } from '@/routes/backend_endpoints';
import { axiosInstance } from '@/services/axiosService';
import moment from 'moment';

const FoundItemsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('all');
  const [location, setLocation] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalItems, setTotalItems] = useState(0);
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchFoundItems();
  }, [currentPage, category, location, sortBy, searchTerm]);

  const fetchFoundItems = async () => {
    setLoading(true);
    try {
      const params = {
        type: 'found',
        page: currentPage,
        limit: itemsPerPage,
        category: category !== 'all' ? category : undefined,
        search: searchTerm || undefined,
        location: location || undefined,
        sort: sortBy === 'newest' ? '-createdAt' : 'createdAt'
      };

      Object.keys(params).forEach(key => {
        if (params[key] === undefined) {
          delete params[key];
        }
      });

      const response = await axiosInstance.get(GET_LOST_FOUND_REPORTS, { params });
      
      if (response.data.success) {
        setItems(response.data.items || []);
        setTotalItems(response.data.total || 0);
        
        const uniqueCategories = [...new Set((response.data.items || []).map(item => item.category))];
        setCategories(['all', ...uniqueCategories]);
      }
    } catch (error) {
      console.error('Error fetching found items:', error);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchFoundItems();
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setCategory('all');
    setLocation('');
    setSortBy('newest');
    setCurrentPage(1);
  };

  const formatDate = (dateString) => {
    return moment(dateString).format('MMM D, YYYY');
  };

  const formatTimeAgo = (dateString) => {
    return moment(dateString).fromNow();
  };

  const handleViewDetails = (itemId) => {
    navigate(`/item-details/${itemId}`);
  };

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const getImageUrl = (imagePath) => {
    if (!imagePath) return 'https://via.placeholder.com/300x200/374151/FFFFFF?text=No+Image';
    if (imagePath.startsWith('http')) return imagePath;
    return `${import.meta.env.VITE_SERVER_URL}/${imagePath}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-900 pt-8 pb-8 px-4 relative">
      {/* Background Image */}
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: "url('/images/authbg.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="absolute inset-0 bg-black/70" />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-4 pt-20">
        
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <FaSearch className="text-green-400 mr-2 text-xl" />
            <h1 className="text-3xl font-bold text-white">Found Items</h1>
          </div>
          <p className="text-gray-300 max-w-3xl mx-auto">
            Browse through items found by our community. If you see your lost item, contact the finder directly.
          </p>
        </div>
        <div className="bg-gray-800 rounded-xl p-6 mb-6 border border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {/* Search Input */}
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by item title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div className="relative">
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg text-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 appearance-none"
              >
                <option value="all">All Categories</option>
                {categories.filter(cat => cat !== 'all').map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="relative">
              <FaMapMarkerAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Filter by location..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div className="relative">
              <select 
                value={sortBy} 
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg text-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 appearance-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={handleSearch}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
              >
                Apply Filters
              </button>
              <button
                onClick={handleClearFilters}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors"
              >
                Clear Filters
              </button>
            </div>
            
            <div className="text-sm text-gray-400">
              Showing {items.length} of {totalItems} found items
            </div>
          </div>
        </div>
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
          </div>
        ) : items.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {items.map((item) => (
                <div key={item._id} className="bg-gray-800 rounded-xl overflow-hidden shadow-lg border border-gray-700 hover:border-gray-600 transition-all duration-300 hover:-translate-y-1">
                  <div className="relative">
                    <img 
                      src={getImageUrl(item.images?.[0])}
                      alt={item.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-2 left-2 bg-gray-900 bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                      {item.category}
                    </div>
                    <div className={`absolute top-2 right-2 ${item.status === 'claimed' ? 'bg-blue-600' : 'bg-green-600'} text-white text-xs px-2 py-1 rounded`}>
                      {item.status || 'unclaimed'}
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <h3 className="font-semibold text-white text-lg mb-1">{item.title}</h3>
                    <p className="text-gray-400 text-sm mb-2 line-clamp-2">{item.description}</p>
                    
                    <div className="flex items-center text-sm text-gray-500 mb-2">
                      <FaMapMarkerAlt className="mr-1 flex-shrink-0" />
                      <span className="truncate">{item.location?.address || 'Location not specified'}</span>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-500 mb-3">
                      <FaClock className="mr-1" />
                      <span>Found: {formatDate(item.date)}</span>
                      <span className="mx-2">•</span>
                      <span>Posted: {formatTimeAgo(item.createdAt)}</span>
                    </div>

                    <div className="flex items-center justify-between mb-3 pt-3 border-t border-gray-700">
                      <div className="flex items-center">
                        <img 
                          src={getImageUrl(item.reportedBy?.userImage)}
                          alt={item.reportedBy?.email}
                          className="w-8 h-8 rounded-full mr-2 object-cover"
                        />
                        <span className="text-sm text-gray-400 truncate">
                          {item.reportedBy?.userName || 'Anonymous'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-400">
                        <FaPhone className="mr-2 flex-shrink-0" />
                        <span className="truncate">{item.contactPhone || 'Not provided'}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-400">
                        <FaEnvelope className="mr-2 flex-shrink-0" />
                        <span className="truncate">{item.contactEmail || 'Not provided'}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleViewDetails(item._id)}
                      className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg transition-all duration-300 transform hover:scale-[1.02] shadow-md hover:shadow-lg flex items-center justify-center group"
                    >
                      <FaEye className="mr-2 group-hover:scale-110 transition-transform" />
                      <span className="font-medium">View Full Details</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mb-8">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                
                <div className="flex gap-1">
                  {[...Array(totalPages)].map((_, index) => {
                    const pageNum = index + 1;
                    if (
                      pageNum === 1 ||
                      pageNum === totalPages ||
                      (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                    ) {
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${
                            currentPage === pageNum
                              ? 'bg-green-600 text-white'
                              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    } else if (
                      pageNum === currentPage - 2 ||
                      pageNum === currentPage + 2
                    ) {
                      return <span key={pageNum} className="text-gray-400">...</span>;
                    }
                    return null;
                  })}
                </div>
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-gray-300">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-lg mb-2">No found items found</p>
            <p className="text-sm text-gray-400 text-center max-w-md">
              {category !== 'all' || location || searchTerm
                ? 'Try adjusting your filters or check back later for new reports.'
                : 'Be the first to report a found item in your area!'}
            </p>
            {(!category || !location || !searchTerm) && (
              <button
                onClick={() => navigate("/report-item/found")}
                className="mt-4 px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center"
              >
                <FaPlus className="mr-2" />
                Report Found Item
              </button>
            )}
          </div>
        )}

        <div className="fixed bottom-8 right-8 z-20">
          <button
            onClick={() => navigate("/report-item/found")}
            className="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg shadow-lg transition-all transform hover:scale-105 flex items-center"
          >
            <FaPlus className="mr-2" />
            Report Found Item
          </button>
        </div>
      </div>
    </div>
  );
};

export default FoundItemsPage;