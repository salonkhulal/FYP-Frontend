import ItemDetailsDrawer from '@/components/Admin-Components/ItemDetailsDrawer';
import { useAppStore } from '@/store';
import moment from 'moment';
import { useEffect, useRef, useState } from 'react';
import { FaCalendarAlt, FaEye, FaSearch, FaTrash } from 'react-icons/fa';

const FoundReports = () => {
  const { reports, reportLoading, removeReportById } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [categoryFilter, setCategoryFilter] = useState('');
  const [filteredReports, setFilteredReports] = useState([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const datePickerRef = useRef(null);

  const categories = [...new Set(reports?.filter(r => r.type === 'found').map(r => r.category).filter(Boolean))];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target)) {
        setShowDatePicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (reports) {
      let foundReports = reports.filter(report => report.type === 'found');

      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        foundReports = foundReports.filter(report => 
          report.title?.toLowerCase().includes(term) ||
          report.description?.toLowerCase().includes(term)
        );
      }

      if (categoryFilter) {
        foundReports = foundReports.filter(report => report.category === categoryFilter);
      }

      if (dateRange.start && dateRange.end) {
        const startDate = moment(dateRange.start).startOf('day');
        const endDate = moment(dateRange.end).endOf('day');
        
        foundReports = foundReports.filter(report => {
          const reportDate = moment(report.date);
          return reportDate.isBetween(startDate, endDate, null, '[]');
        });
      }

      foundReports.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setFilteredReports(foundReports);
    }
  }, [reports, searchTerm, dateRange, categoryFilter]);

  const handleDeleteReport = async (reportId) => {
    await removeReportById(reportId);
  };

  const handleViewItem = (item) => {
    setSelectedItem(item);
    setIsDrawerOpen(true);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <span className="px-3 py-1 text-xs rounded-full bg-green-500/10 text-green-500 border border-green-500/20">active</span>;
      case 'resolved':
        return <span className="px-3 py-1 text-xs rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20">resolved</span>;
      case 'claimed':
        return <span className="px-3 py-1 text-xs rounded-full bg-purple-500/10 text-purple-500 border border-purple-500/20">claimed</span>;
      case 'flagged':
        return <span className="px-3 py-1 text-xs rounded-full bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">flagged</span>;
      default:
        return <span className="px-3 py-1 text-xs rounded-full bg-gray-500/10 text-gray-500 border border-gray-500/20">{status}</span>;
    }
  };

  const handleDateRangeApply = () => {
    setShowDatePicker(false);
  };

  const handleDateRangeClear = () => {
    setDateRange({ start: '', end: '' });
    setShowDatePicker(false);
  };

  const handleCategoryClear = () => {
    setCategoryFilter('');
  };

  if (reportLoading) {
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
          <h1 className="text-3xl font-bold text-white mb-2">Found Reports Management</h1>
          <p className="text-gray-400">Review and manage found item reports</p>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-sm mb-8">
          <div className="p-6 border-b border-gray-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search found reports..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="flex gap-2">
                <div className="relative">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-4 py-2 bg-gray-700 text-gray-300 hover:bg-gray-600 rounded-lg appearance-none pr-8"
                  >
                    <option value="">All Categories</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  {categoryFilter && (
                    <button
                      onClick={handleCategoryClear}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300"
                    >
                      ×
                    </button>
                  )}
                </div>
                
                <div className="relative" ref={datePickerRef}>
                  <button
                    onClick={() => setShowDatePicker(!showDatePicker)}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-700 text-gray-300 hover:bg-gray-600 rounded-lg"
                  >
                    <FaCalendarAlt />
                    Date Range
                  </button>
                  
                  {showDatePicker && (
                    <div className="absolute right-0 mt-2 bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-4 z-10 min-w-[300px]">
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm text-gray-400 mb-1">From Date</label>
                          <input
                            type="date"
                            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                            value={dateRange.start}
                            onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-400 mb-1">To Date</label>
                          <input
                            type="date"
                            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                            value={dateRange.end}
                            onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                          />
                        </div>
                        <div className="flex gap-2 pt-2">
                          <button
                            onClick={handleDateRangeApply}
                            className="flex-1 px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                          >
                            Apply
                          </button>
                          <button
                            onClick={handleDateRangeClear}
                            className="flex-1 px-3 py-2 bg-gray-700 text-gray-300 rounded hover:bg-gray-600"
                          >
                            Clear
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                {(dateRange.start && dateRange.end) && (
                  <button
                    onClick={handleDateRangeClear}
                    className="px-3 py-2 text-sm bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/20"
                  >
                    Clear Filter
                  </button>
                )}
              </div>
            </div>
            
            {(dateRange.start && dateRange.end) && (
              <div className="mt-4 text-sm text-gray-400">
                Showing reports from {moment(dateRange.start).format('MMM D, YYYY')} to {moment(dateRange.end).format('MMM D, YYYY')}
              </div>
            )}
            {categoryFilter && (
              <div className="mt-2 text-sm text-gray-400">
                Showing category: <span className="text-white">{categoryFilter}</span>
              </div>
            )}
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredReports.map((report) => (
                <div key={report._id} className="bg-gray-900 border border-gray-700 rounded-xl p-5 hover:border-gray-600 transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">{report.title}</h3>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(report.status)}
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-400">Category:</span>
                        <span className="text-sm text-white capitalize">{report.category}</span>
                      </div>
                      <p className="text-gray-300 text-sm line-clamp-2">
                        {report.description}
                      </p>
                    </div>
                    
                    <div className="space-y-3 pt-3 border-t border-gray-700">
                      <div className="flex items-center gap-2">
                        <div className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded">
                          {report.location?.address || 'Location not specified'}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-gray-400">{moment(report.date).format('YYYY-MM-DD')}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-gray-400">{report.reportedBy?.userName || 'Unknown User'}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleViewItem(report)}
                            className="text-blue-400 hover:text-blue-300 p-2 hover:bg-blue-500/10 rounded-lg"
                            title="View Details"
                          >
                            <FaEye />
                          </button>
                          <button
                            onClick={() => handleDeleteReport(report._id)}
                            className="text-red-400 hover:text-red-300 p-2 hover:bg-red-500/10 rounded-lg"
                            title="Delete Report"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {filteredReports.length === 0 && (
                <div className="col-span-3 py-12 text-center">
                  <div className="text-gray-500">No found reports found</div>
                  {searchTerm && (
                    <p className="text-gray-400 text-sm mt-2">Try different search terms</p>
                  )}
                  {(dateRange.start && dateRange.end) && (
                    <p className="text-gray-400 text-sm mt-2">Try adjusting the date range</p>
                  )}
                  {categoryFilter && (
                    <p className="text-gray-400 text-sm mt-2">Try changing the category filter</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <ItemDetailsDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        item={selectedItem}
      />
    </>
  );
};

export default FoundReports;
