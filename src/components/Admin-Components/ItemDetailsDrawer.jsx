import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import moment from 'moment';
import { useState } from 'react';
import {
  FaCalendar,
  FaClock,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhone,
  FaTimes,
  FaUser
} from 'react-icons/fa';
import { MdCategory } from 'react-icons/md';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const ItemDetailsDrawer = ({ isOpen, onClose, item }) => {
  const [selectedImage, setSelectedImage] = useState(0);

  if (!item) return null;

  const getImageUrl = (imagePath) => {
    if (!imagePath) return 'https://via.placeholder.com/800x500/374151/FFFFFF?text=No+Image';
    if (imagePath.startsWith('http')) return imagePath;
    return `${import.meta.env.VITE_SERVER_URL || ''}/${imagePath}`;
  };

  const position = item.location ? [item.location.latitude, item.location.longitude] : [51.505, -0.09];

  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      <DrawerContent className="bg-gray-800 border-gray-700 h-[95vh] max-h-[95vh]">
        <div className="p-6 h-full overflow-y-auto">
          <DrawerHeader className="flex items-center justify-between mb-6">
            <DrawerTitle className="text-white text-2xl">Item Details</DrawerTitle>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white p-2 hover:bg-gray-700 rounded-lg"
            >
              <FaTimes className="text-xl" />
            </button>
          </DrawerHeader>
          
          <div className="space-y-6">
            <div className="bg-gray-900 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${item.type === 'lost' ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                    {item.type === 'lost' ? 'LOST ITEM' : 'FOUND ITEM'}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${item.status === 'active' ? 'bg-blue-500/10 text-blue-400' : 'bg-gray-500/10 text-gray-400'}`}>
                    {item.status === 'active' ? 'ACTIVE' : item.status?.toUpperCase() || 'ACTIVE'}
                  </span>
                </div>
                <span className="text-gray-400 text-sm flex items-center">
                  <FaClock className="mr-2" />
                  {moment(item.createdAt).fromNow()}
                </span>
              </div>

              <h1 className="text-2xl font-bold text-white mb-3">{item.title}</h1>
              <p className="text-gray-300 text-lg mb-6">{item.description}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-4">
                  <div className="flex items-center">
                    <MdCategory className="text-gray-400 mr-3 text-xl" />
                    <div>
                      <p className="text-gray-400 text-sm">Category</p>
                      <p className="text-white font-medium capitalize">{item.category || 'Not specified'}</p>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <FaCalendar className="text-gray-400 mr-3 text-xl" />
                    <div>
                      <p className="text-gray-400 text-sm">{item.type === 'lost' ? 'Date Lost' : 'Date Found'}</p>
                      <p className="text-white font-medium">{moment(item.date).format('MMMM D, YYYY')}</p>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <FaUser className="text-gray-400 mr-3 text-xl" />
                    <div>
                      <p className="text-gray-400 text-sm">Reported By</p>
                      <p className="text-white font-medium">{item.reportedBy?.userName || 'Anonymous'}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center">
                    <FaPhone className="text-gray-400 mr-3 text-xl" />
                    <div>
                      <p className="text-gray-400 text-sm">Contact Phone</p>
                      <p className="text-white font-medium">{item.contactPhone || 'Not provided'}</p>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <FaEnvelope className="text-gray-400 mr-3 text-xl" />
                    <div>
                      <p className="text-gray-400 text-sm">Contact Email</p>
                      <p className="text-white font-medium">{item.contactEmail || 'Not provided'}</p>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <FaMapMarkerAlt className="text-gray-400 mr-3 text-xl" />
                    <div>
                      <p className="text-gray-400 text-sm">Location</p>
                      <p className="text-white font-medium">{item.location?.address || 'Location not specified'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {item.images && item.images.length > 0 && (
              <div className="bg-gray-900 rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Images</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  {item.images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`rounded-lg overflow-hidden border-2 ${selectedImage === index ? 'border-blue-500' : 'border-gray-700'} transition-all`}
                    >
                      <img 
                        src={getImageUrl(img)} 
                        alt={`Item ${index + 1}`}
                        className="w-full h-32 object-cover hover:scale-105 transition-transform"
                      />
                    </button>
                  ))}
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Image {selectedImage + 1} of {item.images.length}</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedImage(prev => Math.max(prev - 1, 0))}
                      disabled={selectedImage === 0}
                      className="px-3 py-1 bg-gray-700 text-white rounded-lg disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setSelectedImage(prev => Math.min(prev + 1, item.images.length - 1))}
                      disabled={selectedImage === item.images.length - 1}
                      className="px-3 py-1 bg-gray-700 text-white rounded-lg disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}

            {item.location && item.location.latitude && item.location.longitude && (
              <div className="bg-gray-900 rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Location on Map</h2>
                <div className="h-64 rounded-lg overflow-hidden mb-3">
                  <MapContainer center={position} zoom={13} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    <Marker position={position}>
                      <Popup>
                        <div className="p-2">
                          <strong className="text-gray-800">{item.title}</strong><br />
                          <span className="text-gray-600">{item.location.address}</span>
                        </div>
                      </Popup>
                    </Marker>
                  </MapContainer>
                </div>
                <div className="text-sm text-gray-400">
                  <p>Coordinates: {item.location.latitude.toFixed(6)}, {item.location.longitude.toFixed(6)}</p>
                </div>
              </div>
            )}

            <div className="bg-gray-900 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">Report Information</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center border-b border-gray-700 pb-2">
                  <span className="text-gray-400">Item ID</span>
                  <span className="text-white text-sm font-mono truncate">{item._id}</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-700 pb-2">
                  <span className="text-gray-400">Reported</span>
                  <span className="text-white">{moment(item.createdAt).format('MMM D, YYYY')}</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-700 pb-2">
                  <span className="text-gray-400">Last Updated</span>
                  <span className="text-white">{moment(item.updatedAt).format('MMM D, YYYY')}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Images Count</span>
                  <span className="text-white">{item.images?.length || 0}</span>
                </div>
              </div>
            </div>

            {item.reportedBy && (
              <div className="bg-gray-900 rounded-xl p-6">
                <h3 className="text-lg font-bold text-white mb-4">Reported By</h3>
                <div className="flex items-center mb-4">
                  {item.reportedBy.userImage ? (
                    <img 
                      src={getImageUrl(item.reportedBy.userImage)} 
                      alt={item.reportedBy.userName}
                      className="w-12 h-12 rounded-full mr-3 object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-semibold mr-3">
                      {item.reportedBy.userName?.charAt(0) || 'U'}
                    </div>
                  )}
                  <div>
                    <p className="text-white font-medium">{item.reportedBy.userName || 'Anonymous'}</p>
                    <p className="text-gray-400 text-sm">{item.reportedBy.email || 'Email not available'}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default ItemDetailsDrawer;