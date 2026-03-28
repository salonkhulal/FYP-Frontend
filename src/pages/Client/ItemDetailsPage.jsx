import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UPDATE_ITEM_STATUS, CREATE_CHAT_ROOM } from '@/routes/backend_endpoints';
import { axiosInstance } from '@/services/axiosService';
import { useAppStore } from '@/store';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { FaArrowLeft, FaCalendar, FaCheckCircle, FaClock, FaEnvelope, FaMapMarkerAlt, FaPhone, FaUser } from 'react-icons/fa';
import { MdCategory } from 'react-icons/md';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const ItemDetailsPage = () => {
    const { reports, reportLoading, user, fetchAllReports } = useAppStore();
    const { id } = useParams();
    const navigate = useNavigate();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [contacting, setContacting] = useState(false);

    useEffect(() => {
        if (reports && id) {
            const foundItem = reports.find(report => report._id === id);
            setItem(foundItem);
            setLoading(false);
        }
    }, [reports, id]);

    const getImageUrl = (imagePath) => {
        if (!imagePath) return 'https://via.placeholder.com/800x500/374151/FFFFFF?text=No+Image';
        if (imagePath.startsWith('http')) return imagePath;
        return `${import.meta.env.VITE_SERVER_URL || ''}/${imagePath}`;
    };

    const handleUpdateStatus = async (newStatus) => {
        if (!user || !item) return;

        setUpdatingStatus(true);
        try {
            const response = await axiosInstance.patch(
                `${UPDATE_ITEM_STATUS}/${item._id}/${user._id}`,
                { status: newStatus },
                { withCredentials: true }
            );

            if (response.status === 200) {
                await fetchAllReports();
                toast.success(response.data.message || "Status updated successfully");
                
                const updatedItem = reports.find(report => report._id === id);
                setItem(updatedItem);
            }
        } catch (error) {
            console.error("Update status error:", error);
            toast.error(error.response?.data?.message || "Failed to update status");
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handleContactReporter = async () => {
        if (!user || !item) {
            toast.error("Please login to contact reporter");
            return;
        }

        if (user._id === item.reportedBy?._id) {
            toast.error("You cannot contact yourself");
            return;
        }

        setContacting(true);
        try {
            const response = await axiosInstance.post(
                CREATE_CHAT_ROOM,
                {
                    otherUserId: item.reportedBy._id,
                    itemId: item._id,
                },
                { withCredentials: true }
            );

            if (response.status === 201 || response.status === 200) {
                toast.success(response.data.message || "Chat room created successfully!");
                navigate(`/chat?room=${response.data.room._id}`);
            }
        } catch (error) {
            console.error("Contact reporter error:", error);
            toast.error(error.response?.data?.message || "Failed to create chat room");
        } finally {
            setContacting(false);
        }
    };

    const showClaimButton = item && 
        user && 
        item.reportedBy?._id === user._id && 
        item.type === 'lost' && 
        item.status !== 'claimed' && 
        (item.status === 'active' || item.status === 'matched');  

    const showCloseButton = item && 
        user && 
        item.reportedBy?._id === user._id && 
        item.type === 'found' && 
        item.status !== 'closed' && 
        (item.status === 'active' || item.status === 'matched');  

    if (loading || reportLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!item) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex flex-col items-center justify-center">
                <div className="text-6xl mb-4">❌</div>
                <h1 className="text-2xl font-bold text-white mb-2">Item Not Found</h1>
                <p className="text-gray-400 mb-6">The item you're looking for doesn't exist or has been removed.</p>
                <button 
                    onClick={() => navigate(-1)}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center"
                >
                    <FaArrowLeft className="mr-2" />
                    Go Back
                </button>
            </div>
        );
    }

    const position = item.location ? [item.location.latitude, item.location.longitude] : [51.505, -0.09];
    const isReporter = user && item.reportedBy?._id === user._id;
    const reporterInitials = item.reportedBy?.userName 
        ? item.reportedBy.userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : 'U';

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 pt-8 pb-8 px-4">
            <div className="max-w-7xl mx-auto px-4 pt-20">
                <button 
                    onClick={() => navigate(-1)}
                    className="mb-6 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors flex items-center"
                >
                    <FaArrowLeft className="mr-2" />
                    Back to {item.type === 'lost' ? 'Lost Items' : 'Found Items'}
                </button>

                <div className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700">
                    <div className="p-6">
                        <div className="flex flex-col lg:flex-row gap-6">
                            <div className="lg:w-2/3">
                                <div className="bg-gray-900 rounded-lg p-4 mb-4">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center">
                                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${item.type === 'lost' ? 'bg-red-900 text-red-200' : 'bg-green-900 text-green-200'}`}>
                                                {item.type === 'lost' ? 'LOST ITEM' : 'FOUND ITEM'}
                                            </span>
                                            <span className={`ml-2 px-3 py-1 rounded-full text-sm font-medium ${item.status === 'active' ? 'bg-blue-900 text-blue-200' : 'bg-gray-700 text-gray-300'}`}>
                                                {item.status === 'active' ? 'ACTIVE' : item.status?.toUpperCase() || 'ACTIVE'}
                                            </span>
                                            {item.status === 'matched' && (
                                                <span className="ml-2 px-3 py-1 rounded-full text-sm font-medium bg-purple-900 text-purple-200">
                                                    MATCHED
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-gray-400 text-sm flex items-center">
                                            <FaClock className="mr-1" />
                                            {moment(item.createdAt).fromNow()}
                                        </span>
                                    </div>

                                    <h1 className="text-3xl font-bold text-white mb-2">{item.title}</h1>
                                    <p className="text-gray-300 text-lg mb-6">{item.description}</p>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                        <div className="space-y-4">
                                            <div className="flex items-center">
                                                <MdCategory className="text-gray-400 mr-3 text-xl" />
                                                <div>
                                                    <p className="text-gray-400 text-sm">Category</p>
                                                    <p className="text-white font-medium">{item.category || 'Not specified'}</p>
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

                                    {showClaimButton && (
                                        <div className="mt-6 p-4 bg-purple-900/20 border border-purple-700/30 rounded-lg">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h3 className="text-white font-semibold">Item Status: {item.status === 'matched' ? 'Matched!' : 'Active'}</h3>
                                                    <p className="text-purple-200 text-sm">
                                                        {item.status === 'matched' 
                                                            ? 'This item has been matched. You can now mark it as claimed.' 
                                                            : 'You can update the status of this lost item.'}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => handleUpdateStatus('claimed')}
                                                    disabled={updatingStatus}
                                                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center disabled:opacity-50"
                                                >
                                                    <FaCheckCircle className="mr-2" />
                                                    {updatingStatus ? 'Updating...' : 'Mark as Claimed'}
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {showCloseButton && (
                                        <div className="mt-6 p-4 bg-green-900/20 border border-green-700/30 rounded-lg">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h3 className="text-white font-semibold">Item Status: {item.status === 'matched' ? 'Matched!' : 'Active'}</h3>
                                                    <p className="text-green-200 text-sm">
                                                        {item.status === 'matched' 
                                                            ? 'This found item has been matched. You can now close this report.' 
                                                            : 'You can update the status of this found item.'}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => handleUpdateStatus('closed')}
                                                    disabled={updatingStatus}
                                                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center disabled:opacity-50"
                                                >
                                                    <FaCheckCircle className="mr-2" />
                                                    {updatingStatus ? 'Updating...' : 'Close Report'}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {item.images && item.images.length > 0 && (
                                    <div className="bg-gray-900 rounded-lg p-4 mb-6">
                                        <h2 className="text-xl font-bold text-white mb-4">Images</h2>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            {item.images.map((img, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() => setSelectedImage(index)}
                                                    className={`rounded-lg overflow-hidden border-2 ${selectedImage === index ? 'border-blue-500' : 'border-gray-700'} transition-all`}
                                                >
                                                    <img 
                                                        src={getImageUrl(img)} 
                                                        alt={`Item ${index + 1}`}
                                                        className="w-full h-40 object-cover hover:scale-105 transition-transform"
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {item.location && item.location.latitude && item.location.longitude && (
                                    <div className="bg-gray-900 rounded-lg p-4">
                                        <h2 className="text-xl font-bold text-white mb-4">Location on Map</h2>
                                        <div className="h-80 rounded-lg overflow-hidden">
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
                                        <div className="mt-3 text-sm text-gray-400">
                                            <p>Coordinates: {item.location.latitude.toFixed(6)}, {item.location.longitude.toFixed(6)}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="lg:w-1/3">
                                <div className="sticky top-6">
                                    <div className="bg-gray-900 rounded-lg p-4 mb-4">
                                        <h3 className="text-lg font-bold text-white mb-4">Item Details</h3>
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center border-b border-gray-700 pb-2">
                                                <span className="text-gray-400">Item ID</span>
                                                <span className="text-white text-sm font-mono">{item._id}</span>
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

                                    <div className="bg-gray-900 rounded-lg p-4">
                                        <h3 className="text-lg font-bold text-white mb-4">Reported By</h3>
                                        <div className="flex items-center mb-4">
                                            <Avatar className="w-12 h-12 border-2 border-gray-600">
                                                <AvatarImage src={item.reportedBy?.userImage ? getImageUrl(item.reportedBy.userImage) : undefined} alt={item.reportedBy?.userName || 'User'} />
                                                <AvatarFallback className="bg-gray-700 text-gray-300">
                                                    {reporterInitials}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="ml-3">
                                                <p className="text-white font-medium">{item.reportedBy?.userName || 'Anonymous'}</p>
                                                <p className="text-gray-400 text-sm">{item.reportedBy?.email || 'Email not available'}</p>
                                            </div>
                                        </div>
                                        {!isReporter && (
                                            <button 
                                                onClick={handleContactReporter}
                                                disabled={contacting}
                                                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center justify-center disabled:opacity-50"
                                            >
                                                <FaEnvelope className="mr-2" />
                                                {contacting ? 'Creating Chat...' : 'Contact Reporter'}
                                            </button>
                                        )}
                                    </div>

                                    {item.images && item.images.length > 0 && (
                                        <div className="bg-gray-900 rounded-lg p-4 mt-4">
                                            <h3 className="text-lg font-bold text-white mb-4">Main Image</h3>
                                            <img 
                                                src={getImageUrl(item.images[selectedImage])}
                                                alt={item.title}
                                                className="w-full h-64 object-cover rounded-lg"
                                            />
                                            <div className="mt-3 flex items-center justify-between">
                                                <span className="text-gray-400">Image {selectedImage + 1} of {item.images.length}</span>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => setSelectedImage(prev => Math.max(prev - 1, 0))}
                                                        disabled={selectedImage === 0}
                                                        className="px-3 py-1 bg-gray-700 text-white rounded disabled:opacity-50"
                                                    >
                                                        Prev
                                                    </button>
                                                    <button
                                                        onClick={() => setSelectedImage(prev => Math.min(prev + 1, item.images.length - 1))}
                                                        disabled={selectedImage === item.images.length - 1}
                                                        className="px-3 py-1 bg-gray-700 text-white rounded disabled:opacity-50"
                                                    >
                                                        Next
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ItemDetailsPage;