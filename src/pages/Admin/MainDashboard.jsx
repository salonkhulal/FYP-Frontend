import { useAppStore } from '@/store';
import { useMemo } from 'react';
import { FaBoxOpen, FaChartLine, FaCheckCircle, FaRegClock, FaSearch, FaUsers } from 'react-icons/fa';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const formatTimeAgo = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays < 7) return `${diffDays} days ago`;
  return `${Math.floor(diffDays / 7)} weeks ago`;
};

const getMonthName = (monthNumber) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[monthNumber - 1] || months[0];
};

const MainDashboard = () => {
  const { reports, users, reportLoading, userLoading,matches } = useAppStore();

  const regularUsers = useMemo(() => {
    if (!users || userLoading) return [];
    return users.filter(user => !user.userRole?.includes('admin'));
  }, [users, userLoading]);

  const dashboardStats = useMemo(() => {
    if (reportLoading || userLoading) {
      return {
        totalUsers: 0,
        lostReports: 0,
        foundReports: 0,
        totalMatches: 0,
      };
    }

    const lostReports = reports?.filter(report => report.type === 'lost') || [];
    const foundReports = reports?.filter(report => report.type === 'found') || [];

    const totalMatches = matches?.length || 0;
    console.log("Total Matches:", totalMatches);

    return {
      totalUsers: regularUsers?.length || 0,
      lostReports: lostReports?.length || 0,
      foundReports: foundReports?.length || 0,
      totalMatches: totalMatches,
    };
  }, [reports, regularUsers, reportLoading, userLoading]);

  const recentActivities = useMemo(() => {
    if (!reports || reportLoading) return [];
    
    const sortedReports = [...reports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    return sortedReports.slice(0, 5).map(report => ({
      id: report._id,
      userName: report.reportedBy?.userName || 'Anonymous',
      action: report.type === 'lost' ? 'reported a lost item' : 'reported a found item',
      time: formatTimeAgo(report.createdAt),
      icon: report.type === 'lost' ? <FaBoxOpen className="text-red-500" /> : <FaSearch className="text-green-500" />,
      title: report.title
    }));
  }, [reports, reportLoading]);

  const userRegistrationData = useMemo(() => {
    if (!regularUsers || userLoading) return Array(12).fill().map((_, i) => ({ month: getMonthName(i + 1), users: 0 }));

    const currentYear = new Date().getFullYear();
    const monthlyCounts = Array(12).fill(0);

    regularUsers.forEach(user => {
      const userDate = new Date(user.createdAt);
      if (userDate.getFullYear() === currentYear) {
        const month = userDate.getMonth();
        monthlyCounts[month]++;
      }
    });

    return monthlyCounts.map((count, index) => ({
      month: getMonthName(index + 1),
      users: count
    }));
  }, [regularUsers, userLoading]);

  const itemsReportTrendData = useMemo(() => {
    if (!reports || reportLoading) return Array(12).fill().map((_, i) => ({ month: getMonthName(i + 1), lost: 0, found: 0, total: 0 }));

    const currentYear = new Date().getFullYear();
    const monthlyLostCounts = Array(12).fill(0);
    const monthlyFoundCounts = Array(12).fill(0);

    reports.forEach(report => {
      const reportDate = new Date(report.createdAt);
      if (reportDate.getFullYear() === currentYear) {
        const month = reportDate.getMonth();
        if (report.type === 'lost') {
          monthlyLostCounts[month]++;
        } else if (report.type === 'found') {
          monthlyFoundCounts[month]++;
        }
      }
    });

    return monthlyLostCounts.map((lostCount, index) => ({
      month: getMonthName(index + 1),
      lost: lostCount,
      found: monthlyFoundCounts[index],
      total: lostCount + monthlyFoundCounts[index]
    }));
  }, [reports, reportLoading]);

  const statCards = [
    {
      title: "Total Users",
      value: dashboardStats.totalUsers,
      icon: <FaUsers className="text-xl text-blue-500" />,
      color: "bg-blue-500/10 border-blue-500/20"
    },
    {
      title: "Lost Reports",
      value: dashboardStats.lostReports,
      icon: <FaBoxOpen className="text-xl text-red-500" />,
      color: "bg-red-500/10 border-red-500/20"
    },
    {
      title: "Found Reports",
      value: dashboardStats.foundReports,
      icon: <FaSearch className="text-xl text-green-500" />,
      color: "bg-green-500/10 border-green-500/20"
    },
    {
      title: "Total Matches",
      value: dashboardStats.totalMatches,
      icon: <FaCheckCircle className="text-xl text-purple-500" />,
      color: "bg-purple-500/10 border-purple-500/20"
    }
  ];

  if (reportLoading || userLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard Overview</h1>
        <p className="text-gray-400">Monitor and manage SmartFinder platform</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <div key={index} className={`${stat.color} border rounded-xl p-6 transition-all hover:scale-[1.02]`}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-white/5 rounded-lg">
                {stat.icon}
              </div>
            </div>
            <h3 className="text-3xl font-bold text-white mb-1">{stat.value}</h3>
            <p className="text-gray-400">{stat.title}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">User Registration Trend (Current Year)</h2>
            <FaChartLine className="text-gray-400" />
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userRegistrationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#FFFFFF' }}
                  labelStyle={{ color: '#D1D5DB' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="users" 
                  stroke="#3B82F6" 
                  strokeWidth={3}
                  dot={{ stroke: '#3B82F6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, fill: '#3B82F6' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Recent Activity</h2>
            <FaRegClock className="text-gray-400" />
          </div>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-center p-3 hover:bg-gray-700/50 rounded-lg transition-colors">
                <div className="p-2 bg-gray-700 rounded-lg mr-3">
                  {activity.icon}
                </div>
                <div className="flex-1">
                  <p className="text-white">
                    <span className="font-medium">{activity.userName}</span> {activity.action}
                  </p>
                  <p className="text-sm text-gray-400">{activity.title}</p>
                </div>
                <span className="text-sm text-gray-400">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 bg-gray-800 rounded-xl border border-gray-700 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Items Report Trend (Current Year)</h2>
          <FaChartLine className="text-gray-400" />
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={itemsReportTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#FFFFFF' }}
                labelStyle={{ color: '#D1D5DB' }}
              />
              <Bar 
                dataKey="lost" 
                fill="#EF4444" 
                name="Lost Reports"
                radius={[4, 4, 0, 0]}
              />
              <Bar 
                dataKey="found" 
                fill="#10B981" 
                name="Found Reports"
                radius={[4, 4, 0, 0]}
              />
              <Bar 
                dataKey="total" 
                fill="#3B82F6" 
                name="Total Reports"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default MainDashboard;