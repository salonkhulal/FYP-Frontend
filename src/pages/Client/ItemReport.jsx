import { REPORT_ITEM } from '@/routes/backend_endpoints';
import { axiosInstance } from '@/services/axiosService';
import { useAppStore } from '@/store';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import { FaEnvelope, FaMapMarkerAlt, FaPhone, FaTrash, FaUpload, FaSpinner } from 'react-icons/fa';
import { FiCalendar } from 'react-icons/fi';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import { useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function LocationMarker({ position, setPosition, setAddress, setIsLoadingAddress }) {
  const map = useMapEvents({
    async click(e) {
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
      map.flyTo(e.latlng, map.getZoom());
      
      setIsLoadingAddress(true);
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
        );
        const data = await response.json();
        if (data.display_name) {
          setAddress(data.display_name);
        }
      } catch (error) {
        console.error('Error getting address:', error);
      } finally {
        setIsLoadingAddress(false);
      }
    },
  });

  return position === null ? null : (
    <Marker
      position={position}
      draggable={true}
      eventHandlers={{
        async dragend(e) {
          const marker = e.target;
          const newPosition = marker.getLatLng();
          setPosition([newPosition.lat, newPosition.lng]);
          
          setIsLoadingAddress(true);
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${newPosition.lat}&lon=${newPosition.lng}&zoom=18&addressdetails=1`
            );
            const data = await response.json();
            if (data.display_name) {
              setAddress(data.display_name);
            }
          } catch (error) {
            console.error('Error getting address:', error);
          } finally {
            setIsLoadingAddress(false);
          }
        },
      }}
    />
  );
}

const ItemReportPage = () => {
  const { type } = useParams();
  const navigate = useNavigate();
  const { user, fetchAllReports } = useAppStore();
  const [position, setPosition] = useState(null);
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    address: '',
    date: new Date().toISOString().split('T')[0],
    contactPhone: user?.phoneNumber || '',
    contactEmail: user?.email || '',
  });

  const [formErrors, setFormErrors] = useState({
    title: '',
    description: '',
    category: '',
    address: '',
    date: '',
    contactPhone: '',
    contactEmail: '',
  });

  useEffect(() => {
    if (type !== 'lost' && type !== 'found') {
      navigate(-1);
    }
  }, [type, navigate]);

  useEffect(() => {
    if (navigator.geolocation && !position) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          setPosition([latitude, longitude]);
          
          setIsLoadingAddress(true);
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
            );
            const data = await response.json();
            if (data.display_name) {
              setFormData(prev => ({
                ...prev,
                address: data.display_name
              }));
            }
          } catch (error) {
            console.error('Error getting address:', error);
          } finally {
            setIsLoadingAddress(false);
          }
        },
        (err) => {
          console.error('Geolocation error:', err);
          setPosition([51.505, -0.09]);
        }
      );
    }
  }, []);

  useEffect(() => {
    if (position) {
      const getAddressFromCoordinates = async () => {
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${position[0]}&lon=${position[1]}&zoom=18&addressdetails=1`
          );
          const data = await response.json();
          if (data.display_name) {
            setFormData(prev => ({
              ...prev,
              address: data.display_name
            }));
          }
        } catch (error) {
          console.error('Error getting address:', error);
        }
      };
      
      getAddressFromCoordinates();
    }
  }, [position]);

  const validateForm = () => {
    const errors = {};
    let isValid = true;

    if (!formData.title.trim()) {
      errors.title = 'Title is required';
      isValid = false;
    } else if (formData.title.length < 3) {
      errors.title = 'Title must be at least 3 characters';
      isValid = false;
    }

    if (!formData.description.trim()) {
      errors.description = 'Description is required';
      isValid = false;
    } else if (formData.description.length < 10) {
      errors.description = 'Description must be at least 10 characters';
      isValid = false;
    }

    if (!formData.category) {
      errors.category = 'Category is required';
      isValid = false;
    }

    if (!formData.address.trim()) {
      errors.address = 'Address is required';
      isValid = false;
    } else if (formData.address.length < 5) {
      errors.address = 'Address must be at least 5 characters';
      isValid = false;
    }

    if (!formData.date) {
      errors.date = 'Date is required';
      isValid = false;
    }

    if (!formData.contactPhone.trim()) {
      errors.contactPhone = 'Phone number is required';
      isValid = false;
    } else if (formData.contactPhone.length !== 10) {
      errors.contactPhone = 'Phone number must be 10 digits';
      isValid = false;
    } else if (!/^\d+$/.test(formData.contactPhone)) {
      errors.contactPhone = 'Phone number must contain only numbers';
      isValid = false;
    }

    if (!formData.contactEmail.trim()) {
      errors.contactEmail = 'Email is required';
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
      errors.contactEmail = 'Please enter a valid email address';
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    
    if (images.length + files.length > 3) {
      setError('You can only upload up to 3 images');
      return;
    }

    const newImages = [...images];
    const newPreviews = [...imagePreviews];

    files.forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }

      if (!file.type.startsWith('image/')) {
        setError('Please upload only image files');
        return;
      }

      newImages.push(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result);
        setImagePreviews([...newPreviews]);
      };
      reader.readAsDataURL(file);
    });

    setImages(newImages);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setImages(newImages);
    setImagePreviews(newPreviews);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    let processedValue = value;
    
    if (name === 'contactPhone') {
      processedValue = value.replace(/\D/g, '');
      if (processedValue.length > 10) {
        processedValue = processedValue.substring(0, 10);
      }
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue,
    }));
    
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    if (!position) {
      setError('Please select a location on the map');
      return;
    }

    if (images.length === 0) {
      setError('Please upload at least one image');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formDataToSend = new FormData();
      
      formDataToSend.append('reportedBy', user._id);
      formDataToSend.append('type', type);
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('location[latitude]', position[0]);
      formDataToSend.append('location[longitude]', position[1]);
      formDataToSend.append('location[address]', formData.address);
      formDataToSend.append('date', formData.date);
      formDataToSend.append('status', 'active');
      formDataToSend.append('contactPhone', formData.contactPhone);
      formDataToSend.append('contactEmail', formData.contactEmail);

      images.forEach((image) => {
        formDataToSend.append('images', image);
      });
      
      const response = await axiosInstance.post(REPORT_ITEM, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        withCredentials: true,
      });
      
      if(response.status===200 || response.status===201){
        toast.success(response.data.message||'Item reported successfully');
        await fetchAllReports();
        navigate('/profile');
      }
    } catch (err) {
      console.error('Error reporting item:', err);
      toast.error(err.response?.data?.message || 'Failed to report item. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const setAddress = (address) => {
    setFormData(prev => ({
      ...prev,
      address: address
    }));
  };

  if (!type || (type !== 'lost' && type !== 'found')) {
    return null;
  }

  return (
    <div className="relative min-h-screen bg-gray-900">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{ backgroundImage: "url('/images/authbg.jpg')" }}
      />
      <div className="absolute inset-0" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8 pt-24">
        <div className="bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-700">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white">
              Report {type === 'lost' ? 'Lost' : 'Found'} Item
            </h1>
            <p className="text-gray-400 mt-2">
              Please provide details about the item you {type === 'lost' ? 'lost' : 'found'}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                <div>
                  <label className="block text-gray-300 mb-2">Item Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Blue Backpack, Black Wallet"
                  />
                  {formErrors.title && (
                    <p className="text-red-400 text-sm mt-1">{formErrors.title}</p>
                  )}
                </div>

                <div>
                  <label className="block text-gray-300 mb-2">Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe the item in detail (color, brand, size, unique features...)"
                  />
                  {formErrors.description && (
                    <p className="text-red-400 text-sm mt-1">{formErrors.description}</p>
                  )}
                </div>

                <div>
                  <label className="block text-gray-300 mb-2">Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select a category</option>
                    <option value="electronics">Electronics</option>
                    <option value="documents">Documents</option>
                    <option value="clothing">Clothing</option>
                    <option value="jewelry">Jewelry</option>
                    <option value="accessories">Accessories</option>
                    <option value="bags">Bags & Wallets</option>
                    <option value="keys">Keys</option>
                    <option value="other">Other</option>
                  </select>
                  {formErrors.category && (
                    <p className="text-red-400 text-sm mt-1">{formErrors.category}</p>
                  )}
                </div>

                <div>
                  <label className="block text-gray-300 mb-2">Date {type === 'lost' ? 'Lost' : 'Found'} *</label>
                  <div className="relative">
                    <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleInputChange}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-10 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  {formErrors.date && (
                    <p className="text-red-400 text-sm mt-1">{formErrors.date}</p>
                  )}
                </div>

                <div>
                  <label className="block text-gray-300 mb-2">{type.toUpperCase()} Address *</label>
                  <div className="relative">
                    <FaMapMarkerAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-10 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Address will auto-fill when you click on map"
                      disabled={isLoadingAddress}

                    />
                    {isLoadingAddress && (
                      <FaSpinner className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-400 animate-spin" />
                    )}
                  </div>
                  {formErrors.address && (
                    <p className="text-red-400 text-sm mt-1">{formErrors.address}</p>
                  )}
                </div>

                <div>
                  <label className="block text-gray-300 mb-2">Contact Phone *</label>
                  <div className="relative">
                    <FaPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="tel"
                      name="contactPhone"
                      value={formData.contactPhone}
                      onChange={handleInputChange}
                      maxLength={10}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-10 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="10-digit phone number"
                    />
                  </div>
                  {formErrors.contactPhone && (
                    <p className="text-red-400 text-sm mt-1">{formErrors.contactPhone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-gray-300 mb-2">Contact Email *</label>
                  <div className="relative">
                    <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      name="contactEmail"
                      value={formData.contactEmail}
                      onChange={handleInputChange}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-10 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="your@email.com"
                    />
                  </div>
                  {formErrors.contactEmail && (
                    <p className="text-red-400 text-sm mt-1">{formErrors.contactEmail}</p>
                  )}
                </div>

                <div>
                  <label className="block text-gray-300 mb-2">
                    Upload Images (up to 3) *
                  </label>
                  <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      multiple
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className="cursor-pointer flex flex-col items-center justify-center"
                    >
                      <FaUpload className="text-3xl text-gray-400 mb-2" />
                      <p className="text-gray-400">Click to upload images</p>
                      <p className="text-sm text-gray-500 mt-1">Max 3 images, 5MB each</p>
                    </label>
                  </div>

                  {imagePreviews.length > 0 && (
                    <div className="grid grid-cols-3 gap-4 mt-4">
                      {imagePreviews.map((preview, index) => (
                        <div key={index} className="relative">
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white p-1 rounded-full"
                          >
                            <FaTrash className="text-xs" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-gray-300 mb-2">
                    Select Location on Map *
                  </label>
                  <p className="text-gray-400 text-sm mb-3">
                    Click on the map to mark the location where you {type === 'lost' ? 'lost' : 'found'} the item. Address will auto-fill.
                  </p>
                  <div className="h-96 rounded-lg overflow-hidden border border-gray-600">
                    {position ? (
                      <MapContainer
                        center={position}
                        zoom={13}
                        style={{ height: '100%', width: '100%' }}
                      >
                        <TileLayer
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                        <LocationMarker 
                          position={position} 
                          setPosition={setPosition} 
                          setAddress={setAddress}
                          setIsLoadingAddress={setIsLoadingAddress}
                        />
                      </MapContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-gray-400">
                        <p>Loading map...</p>
                      </div>
                    )}
                  </div>
                  {position && (
                    <p className="text-gray-400 text-sm mt-2">
                      Selected coordinates: {position[0].toFixed(6)}, {position[1].toFixed(6)}
                    </p>
                  )}
                </div>

                <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                  <h3 className="text-lg font-semibold text-white mb-3">Tips for better matches:</h3>
                  <ul className="space-y-2 text-gray-400 text-sm">
                    <li className="flex items-start">
                      <span className="text-green-400 mr-2">•</span>
                      Be specific in your description
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-400 mr-2">•</span>
                      Upload clear photos from different angles
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-400 mr-2">•</span>
                      Provide accurate location details by clicking on map
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-400 mr-2">•</span>
                      Include any unique identifying marks
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-400 mr-2">•</span>
                      Provide correct contact information for verification
                    </li>
                  </ul>
                </div>

                {error && (
                  <div className="bg-red-900/30 border border-red-700 rounded-lg p-4">
                    <p className="text-red-400">{error}</p>
                  </div>
                )}

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 px-4 rounded-lg transition-all duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Reporting...' : `Report ${type === 'lost' ? 'Lost' : 'Found'} Item`}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ItemReportPage;