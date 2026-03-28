import { FaSearch, FaPlus, FaUsers, FaCheckCircle, FaMapMarkerAlt, FaExchangeAlt, FaClock } from 'react-icons/fa';
import { IoLocationSharp } from 'react-icons/io5';
import Lottie from 'lottie-react';
import detectiveAnimation from "@/assets/detective.json";
import { useNavigate } from 'react-router';
import { useAppStore } from '@/store';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Icon } from 'leaflet';
import { useEffect, useState } from 'react';

delete Icon.Default.prototype._getIconUrl;
Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const HomePage = () => {
  const navigate = useNavigate();
  const { users, reports, matches } = useAppStore();
  const [recentLostItems, setRecentLostItems] = useState([]);
  const [recentFoundItems, setRecentFoundItems] = useState([]);
  const [mapMarkers, setMapMarkers] = useState([]);
  const [recentMatches, setRecentMatches] = useState([]);

  const totalUsers = users?.filter(user => !user?.userRole?.includes("admin"))?.length || 0;
  const totalReports = reports?.filter(report => report?.status === "claimed")?.length || 0;

  useEffect(() => {
    if (reports) {
      const lostItems = reports
        .filter(report => report?.type === "lost" && report?.status !== "claimed")
        .sort((a, b) => new Date(b?.createdAt)?.getTime() - new Date(a?.createdAt)?.getTime())
        .slice(0, 2);
      
      const foundItems = reports
        .filter(report => report?.type === "found" && report?.status !== "claimed")
        .sort((a, b) => new Date(b?.createdAt)?.getTime() - new Date(a?.createdAt)?.getTime())
        .slice(0, 2);

      setRecentLostItems(lostItems);
      setRecentFoundItems(foundItems);

      const markers = [...lostItems, ...foundItems]
        ?.filter(item => item?.location && (item?.location?.coordinates || (item?.location?.latitude && item?.location?.longitude)))
        ?.map(item => ({
          position: [
            item?.location?.coordinates?.lat || item?.location?.latitude || 0,
            item?.location?.coordinates?.lng || item?.location?.longitude || 0
          ],
          title: item?.title,
          type: item?.type,
          status: item?.status,
          description: item?.description,
          date: new Date(item?.date || item?.createdAt)?.toLocaleDateString(),
          address: item?.location?.address,
          id: item?._id
        }));
      
      setMapMarkers(markers);
    }
  }, [reports]);

  useEffect(() => {
    if (matches && matches.length > 0) {
      const sortedMatches = matches
        .sort((a, b) => new Date(b?.updatedAt)?.getTime() - new Date(a?.updatedAt)?.getTime())
        .slice(0, 1);
      setRecentMatches(sortedMatches);
    }
  }, [matches]);

  const defaultCenter = [26.6631, 87.2738];
  const defaultZoom = 10;

  const calculateMapCenter = () => {
    if (mapMarkers.length === 0) return defaultCenter;
    
    const validMarkers = mapMarkers.filter(marker => 
      marker.position[0] !== 0 && marker.position[1] !== 0
    );
    
    if (validMarkers.length === 0) return defaultCenter;
    
    const sumLat = validMarkers.reduce((sum, marker) => sum + marker.position[0], 0);
    const sumLng = validMarkers.reduce((sum, marker) => sum + marker.position[1], 0);
    
    return [sumLat / validMarkers.length, sumLng / validMarkers.length];
  };

  const getTimeAgo = (dateString) => {
    if (!dateString) return "Recently";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Recently";
    
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)} days ago`;
    return `${Math.floor(diffInHours / 168)} weeks ago`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Not specified";
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <section className="relative min-h-screen bg-cover bg-center bg-no-repeat flex items-start sm:items-center justify-center pt-16 sm:pt-0 bg-[url('/images/homebg.jpg')]">
        <div className="absolute inset-0 bg-black/70"></div>

        <div className="relative z-10 w-full max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="flex flex-col-reverse lg:flex-row items-center justify-between gap-8">
            <div className="text-center lg:text-left lg:w-1/2">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 leading-tight text-white">
                Find What's <span className="text-red-400">Lost</span>,
                <br />
                Return What's
                <br />
                <span className="text-green-400">Found</span>
              </h1>

              <p className="text-lg sm:text-xl md:text-2xl mb-10 max-w-3xl leading-relaxed text-gray-200">
                SmartFinder connects people who have lost items with those who have found them. 
                Join our community and help reunite belongings with their owners.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-14">
                <button 
                  onClick={() => navigate("/lost")} 
                  className="bg-red-600 cursor-pointer hover:bg-red-700 text-white font-semibold py-4 px-8 rounded-lg text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <FaSearch className="text-white" />
                  Report <span className="font-bold">Lost</span> Item
                </button>
                <button 
                  onClick={() => navigate("/found")} 
                  className="bg-green-600 cursor-pointer hover:bg-green-700 text-white font-semibold py-4 px-8 rounded-lg text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <FaPlus className="text-white" />
                  Report <span className="font-bold">Found</span> Item
                </button>
              </div>

              <div className="flex flex-col sm:flex-row justify-center lg:justify-start items-center gap-6 sm:gap-10 text-base sm:text-lg">
                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-6 py-3 rounded-full border border-white/20">
                  <FaCheckCircle className="text-green-400 text-xl" />
                  <span className="font-semibold text-white">{totalReports} Items Reunited</span>
                </div>

                <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-6 py-3 rounded-full border border-white/20">
                  <FaUsers className="text-blue-400 text-xl" />
                  <span className="font-semibold text-white">{totalUsers} Active Users</span>
                </div>
              </div>
            </div>

            <div className="lg:w-1/2 flex justify-center items-center mb-8 lg:mb-0">
              <div className="w-full max-w-md lg:max-w-lg">
                <Lottie 
                  animationData={detectiveAnimation}
                  loop={true}
                  autoplay={true}
                  className="w-full h-auto"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-white">How SmartFinder Works</h2>
          <p className="text-lg text-gray-300 text-center mb-12 max-w-3xl mx-auto">
            Simple steps to reunite lost items with their owners
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-900 p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-700">
              <div className="w-16 h-16 bg-blue-900/50 rounded-full flex items-center justify-center mb-6 mx-auto">
                <FaPlus className="text-blue-400 text-2xl" />
              </div>
              <h3 className="text-xl font-bold text-center mb-4 text-white">1. Report Your Item</h3>
              <p className="text-gray-300 text-center">
                Upload photos and details of your lost or found item with location information.
              </p>
            </div>

            <div className="bg-gray-900 p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-700">
              <div className="w-16 h-16 bg-purple-900/50 rounded-full flex items-center justify-center mb-6 mx-auto">
                <FaSearch className="text-purple-400 text-2xl" />
              </div>
              <h3 className="text-xl font-bold text-center mb-4 text-white">2. Smart Matching</h3>
              <p className="text-gray-300 text-center">
                Our AI-powered system matches lost and found items based on descriptions and locations.
              </p>
            </div>

            <div className="bg-gray-900 p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-700">
              <div className="w-16 h-16 bg-green-900/50 rounded-full flex items-center justify-center mb-6 mx-auto">
                <FaExchangeAlt className="text-green-400 text-2xl" />
              </div>
              <h3 className="text-xl font-bold text-center mb-4 text-white">3. Connect & Reunite</h3>
              <p className="text-gray-300 text-center">
                Chat securely with potential matches and arrange safe team exchanges.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-white">Recent Reports</h2>
          <p className="text-lg text-gray-300 text-center mb-12">
            Latest lost and found items from our community
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700">
              <div className="p-6 border-b border-gray-700">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <FaMapMarkerAlt className="text-red-400" />
                  Items Map View
                </h3>
              </div>
              <div className="h-96">
                <MapContainer 
                  center={calculateMapCenter()} 
                  zoom={defaultZoom} 
                  className="h-full w-full"
                >
                  <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                  />
                  {mapMarkers.map((marker, index) => (
                    <Marker 
                      key={index} 
                      position={marker.position}
                    >
                      <Popup className="dark-popup">
                        <div className="p-2 bg-gray-800 text-white">
                          <h4 className="font-bold text-lg">{marker?.title}</h4>
                          <p className="text-sm text-gray-300">{marker.description}</p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <span className={`inline-block px-2 py-1 text-xs rounded-full ${marker.type === 'lost' ? 'bg-red-900/50 text-red-300' : 'bg-green-900/50 text-green-300'}`}>
                              {marker.type === 'lost' ? 'Lost' : 'Found'}
                            </span>
                            {marker.status === 'matched' && (
                              <span className="inline-block px-2 py-1 text-xs rounded-full bg-yellow-900/50 text-yellow-300">
                                Matched
                              </span>
                            )}
                          </div>
                          {marker.address && (
                            <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                              <IoLocationSharp />
                              {marker.address}
                            </p>
                          )}
                          <p className="text-xs text-gray-500 mt-2">Reported on: {marker.date}</p>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
              <div className="p-4 bg-gray-800 border-t border-gray-700">
                <div className="flex items-center justify-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-gray-300">Lost Items</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-gray-300">Found Items</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-gray-300">Matched Items</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700">
                <div className="p-6 border-b border-gray-700 bg-red-900/20">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <FaClock className="text-red-400" />
                    Recently Lost
                  </h3>
                </div>
                <div className="divide-y divide-gray-700">
                  {recentLostItems?.length > 0 ? (
                    recentLostItems?.map((item) => (
                      <div key={item?._id} className="p-6 hover:bg-gray-700/50 cursor-pointer transition-colors">
                        <div className="flex items-start gap-4">
                          {item?.images && item?.images?.length > 0 ? (
                            <img 
                              src={`${import.meta.env.VITE_SERVER_URL}/${item?.images[0]}`} 
                              alt={item?.title}
                              className="w-16 h-16 object-cover rounded-lg border border-gray-600"
                            />
                          ) : (
                            <div className="w-16 h-16 bg-gray-700 rounded-lg flex items-center justify-center border border-gray-600">
                              <span className="text-gray-400 text-sm">No image</span>
                            </div>
                          )}
                          <div className="flex-1">
                            <h4 className="font-bold text-white">{item?.title}</h4>
                            <p className="text-sm text-gray-300 line-clamp-2">{item?.description}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <IoLocationSharp className="text-gray-400" />
                              <span className="text-sm text-gray-400">
                                {item?.location?.address || 'Location not specified'}
                              </span>
                            </div>
                            <div className="flex justify-between items-center mt-3">
                              <span className="text-xs text-gray-500">
                                {getTimeAgo(item?.createdAt)}
                              </span>
                              <span className="text-sm font-medium text-red-400">
                                {item?.status === 'matched' ? 'Matched!' : 'Searching...'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-center text-gray-500">
                      No lost items reported recently
                    </div>
                  )}
                </div>
                <div className="p-4 border-t border-gray-700 text-center">
                  <button 
                    onClick={() => navigate('/lost')}
                    className="text-blue-400 hover:text-blue-300 font-medium text-sm"
                  >
                    View All Lost Items →
                  </button>
                </div>
              </div>

              <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700">
                <div className="p-6 border-b border-gray-700 bg-green-900/20">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <FaClock className="text-green-400" />
                    Recently Found
                  </h3>
                </div>
                <div className="divide-y divide-gray-700">
                  {recentFoundItems?.length > 0 ? (
                    recentFoundItems?.map((item) => (
                      <div key={item?._id} className="p-6 hover:bg-gray-700/50 cursor-pointer transition-colors">
                        <div className="flex items-start gap-4">
                          {item?.images && item?.images?.length > 0 ? (
                            <img 
                              src={`${import.meta.env.VITE_SERVER_URL}/${item?.images[0]}`} 
                              alt={item?.title}
                              className="w-16 h-16 object-cover rounded-lg border border-gray-600"
                            />
                          ) : (
                            <div className="w-16 h-16 bg-gray-700 rounded-lg flex items-center justify-center border border-gray-600">
                              <span className="text-gray-400 text-sm">No image</span>
                            </div>
                          )}
                          <div className="flex-1">
                            <h4 className="font-bold text-white">{item?.title}</h4>
                            <p className="text-sm text-gray-300 line-clamp-2">{item?.description}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <IoLocationSharp className="text-gray-400" />
                              <span className="text-sm text-gray-400">
                                {item?.location?.address || 'Location not specified'}
                              </span>
                            </div>
                            <div className="flex justify-between items-center mt-3">
                              <span className="text-xs text-gray-500">
                                {getTimeAgo(item?.createdAt)}
                              </span>
                              <span className="text-sm font-medium text-green-400">
                                {item?.status === 'matched' ? 'Matched!' : 'Available'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-center text-gray-500">
                      No found items reported recently
                    </div>
                  )}
                </div>
                <div className="p-4 border-t border-gray-700 text-center">
                  <button 
                    onClick={() => navigate('/found')}
                    className="text-blue-400 hover:text-blue-300 font-medium text-sm"
                  >
                    View All Found Items →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {recentMatches?.length > 0 && (
            <div className="mt-12">
              <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700">
                <div className="p-6 border-b border-gray-700 bg-yellow-900/20">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <FaCheckCircle className="text-yellow-400" />
                    Recently Matched
                  </h3>
                </div>
                <div className="divide-y divide-gray-700">
                  {recentMatches?.map((match) => (
                    <div key={match?._id} className="p-6 hover:bg-gray-700/50 cursor-pointer transition-colors">
                      <div className="flex flex-col lg:flex-row gap-6">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-4">
                            <span className="text-lg font-bold text-yellow-400">Lost Item</span>
                            <span className="text-xs px-2 py-1 rounded-full bg-red-900/50 text-red-300">
                              Missing
                            </span>
                          </div>
                          <div className="flex items-start gap-4">
                            {match?.lostItem?.images && match?.lostItem?.images?.length > 0 ? (
                              <img 
                                src={`${import.meta.env.VITE_SERVER_URL}/${match?.lostItem?.images[0]}`} 
                                alt={match?.lostItem?.title}
                                className="w-16 h-16 object-cover rounded-lg border border-gray-600"
                              />
                            ) : (
                              <div className="w-16 h-16 bg-gray-700 rounded-lg flex items-center justify-center border border-gray-600">
                                <span className="text-gray-400 text-sm">No image</span>
                              </div>
                            )}
                            <div className="flex-1">
                              <h4 className="font-bold text-white">{match?.lostItem?.title}</h4>
                              <p className="text-sm text-gray-300 line-clamp-2">{match?.lostItem?.description}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <IoLocationSharp className="text-gray-400" />
                                <span className="text-sm text-gray-400">
                                  {match?.lostItem?.location?.address || 'Location not specified'}
                                </span>
                              </div>
                              <div className="mt-3">
                                <p className="text-xs text-gray-500">Contact: {match?.lostItem?.contactPhone || match?.lostItem?.contactEmail || 'N/A'}</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-center">
                          <div className="w-12 h-12 bg-yellow-900/50 rounded-full flex items-center justify-center border border-yellow-700">
                            <FaExchangeAlt className="text-yellow-400 text-xl" />
                          </div>
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-4">
                            <span className="text-lg font-bold text-yellow-400">Found Item</span>
                            <span className="text-xs px-2 py-1 rounded-full bg-green-900/50 text-green-300">
                              Found
                            </span>
                          </div>
                          <div className="flex items-start gap-4">
                            {match?.foundItem?.images && match?.foundItem?.images?.length > 0 ? (
                              <img 
                                src={`${import.meta.env.VITE_SERVER_URL}/${match?.foundItem?.images[0]}`} 
                                alt={match?.foundItem?.title}
                                className="w-16 h-16 object-cover rounded-lg border border-gray-600"
                              />
                            ) : (
                              <div className="w-16 h-16 bg-gray-700 rounded-lg flex items-center justify-center border border-gray-600">
                                <span className="text-gray-400 text-sm">No image</span>
                              </div>
                            )}
                            <div className="flex-1">
                              <h4 className="font-bold text-white">{match?.foundItem?.title}</h4>
                              <p className="text-sm text-gray-300 line-clamp-2">{match?.foundItem?.description}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <IoLocationSharp className="text-gray-400" />
                                <span className="text-sm text-gray-400">
                                  {match?.foundItem?.location?.address || 'Location not specified'}
                                </span>
                              </div>
                              <div className="mt-3">
                                <p className="text-xs text-gray-500">Contact: {match?.foundItem?.contactPhone || match?.foundItem?.contactEmail || 'N/A'}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-6 pt-6 border-t border-gray-700">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                          <div className="flex items-center gap-4">
                            <span className="text-xs px-3 py-1 rounded-full bg-blue-900/50 text-blue-300">
                              Confidence: {(match?.confidence * 100).toFixed(0)}%
                            </span>
                            <span className="text-xs px-3 py-1 rounded-full bg-purple-900/50 text-purple-300">
                              Category: {match?.lostItem?.category || 'Uncategorized'}
                            </span>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-500">Matched on: {formatDate(match?.updatedAt)}</p>
                            <p className="text-xs text-gray-500">({getTimeAgo(match?.updatedAt)})</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-gradient-to-r from-gray-800 to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-400 mb-2">{totalReports}</div>
              <p className="text-gray-300 font-medium">Items Reunited</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-400 mb-2">{totalUsers}+</div>
              <p className="text-gray-300 font-medium">Active Users</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-400 mb-2">90%</div>
              <p className="text-gray-300 font-medium">Success Rate</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-red-400 mb-2">24/7</div>
              <p className="text-gray-300 font-medium">Support Available</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;