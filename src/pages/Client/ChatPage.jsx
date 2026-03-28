
import { useSocket } from '@/components/SocketProvider';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { GET_ROOM_MESSAGES, UPLOAD_MESSAGE_IMAGE } from '@/routes/backend_endpoints';
import { axiosInstance } from '@/services/axiosService';
import { useAppStore } from '@/store';
import moment from 'moment';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FaDownload, FaExternalLinkAlt, FaImage, FaSearch, FaSpinner, FaTimes, FaTrash } from 'react-icons/fa';
import { IoMdSend } from 'react-icons/io';
import { useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';

const ChatPage = () => {
  const { user, rooms, fetchUserRooms, roomLoading, deleteSingleRoom, updateRoomLastMessage } = useAppStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { socket } = useSocket();
  
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [fileUploadProgress, setFileUploadProgress] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showRoomMenu, setShowRoomMenu] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const roomMenuRef = useRef(null);
  const messagesContainerRef = useRef(null);

  const updateUrlWithRoom = useCallback((roomId) => {
    if (searchParams.get('room') === roomId) return;
    const params = new URLSearchParams(searchParams);
    params.set('room', roomId);
    setSearchParams(params, { replace: true });
  }, [searchParams, setSearchParams]);

  const getOtherMember = useCallback((room) => {
    if (!room?.members || !user) return null;
    return room.members.find(member => member._id !== user._id);
  }, [user]);

  const filteredRooms = useMemo(() => {
    if (!Array.isArray(rooms)) return [];
    
    return [...rooms]
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .filter(room => {
        if (!searchQuery.trim()) return true;
        
        const query = searchQuery.toLowerCase();
        const otherMember = getOtherMember(room);
        const otherUserName = otherMember?.userName?.toLowerCase() || '';
        const itemTitle = room?.item?.title?.toLowerCase() || '';
        const lastMessage = room?.lastMessage?.content?.toLowerCase() || '';
        
        return (
          otherUserName.includes(query) ||
          itemTitle.includes(query) ||
          lastMessage.includes(query)
        );
      });
  }, [rooms, searchQuery, getOtherMember]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (roomMenuRef.current && !roomMenuRef.current.contains(event.target)) {
        setShowRoomMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (socket && selectedRoom?._id) {
      socket.emit("joinRoom", selectedRoom._id);
      return () => {
        socket.emit("leaveRoom", selectedRoom._id);
      };
    }
  }, [socket, selectedRoom]);

  useEffect(() => {
    if (!socket) return;

    const handleRoomJoined = () => {};
    const handleRoomJoinError = () => {
      toast.error("Failed to join chat room");
    };

    socket.on("roomJoined", handleRoomJoined);
    socket.on("roomJoinError", handleRoomJoinError);

    return () => {
      socket.off("roomJoined", handleRoomJoined);
      socket.off("roomJoinError", handleRoomJoinError);
    };
  }, [socket]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message) => {
      if (selectedRoom && message.room === selectedRoom._id) {
        setMessages(prev => {
          const filtered = prev.filter(msg => !msg.isTemp);
          return [...filtered, message];
        });
        setSendingMessage(false);
      }
      
      updateRoomLastMessage(message.room, {
        content: message.content || 'Image',
        createdAt: message.createdAt,
        _id: message._id
      });
    };

    const handleMessageDelivered = () => {
      setSendingMessage(false);
    };

    const handleSocketError = (error) => {
      toast.error(error.message || "Socket error occurred");
      setSendingMessage(false);
      setUploadingImage(false);
    };

    socket.on('newMessage', handleNewMessage);
    socket.on('messageDelivered', handleMessageDelivered);
    socket.on('error', handleSocketError);

    return () => {
      socket.off('newMessage', handleNewMessage);
      socket.off('messageDelivered', handleMessageDelivered);
      socket.off('error', handleSocketError);
    };
  }, [socket, selectedRoom, updateRoomLastMessage]);

  useEffect(() => {
    if (user) {
      fetchUserRooms(user._id);
    }
  }, [user, fetchUserRooms]);

  useEffect(() => {
    if (Array.isArray(rooms) && rooms.length > 0) {
      const roomIdFromUrl = searchParams.get('room');
      const sortedRooms = [...rooms].sort((a, b) => 
        new Date(b.updatedAt) - new Date(a.updatedAt)
      );

      if (roomIdFromUrl) {
        const room = rooms.find(r => r._id === roomIdFromUrl);
        if (room) {
          if (!selectedRoom || selectedRoom._id !== room._id) {
            setSelectedRoom(room);
            fetchRoomMessages(room._id);
          }
        } else {
          const mostRecentRoom = sortedRooms[0];
          if (!selectedRoom || selectedRoom._id !== mostRecentRoom._id) {
            setSelectedRoom(mostRecentRoom);
            fetchRoomMessages(mostRecentRoom._id);
            updateUrlWithRoom(mostRecentRoom._id);
          }
        }
      } else {
        const mostRecentRoom = sortedRooms[0];
        if (!selectedRoom || selectedRoom._id !== mostRecentRoom._id) {
          setSelectedRoom(mostRecentRoom);
          if (mostRecentRoom) {
            fetchRoomMessages(mostRecentRoom._id);
            updateUrlWithRoom(mostRecentRoom._id);
          }
        }
      }
    }
  }, [rooms, searchParams, selectedRoom, updateUrlWithRoom]);

  const fetchRoomMessages = async (roomId) => {
    if (!roomId) return;
    setLoadingMessages(true);
    try {
      const response = await axiosInstance.get(
        `${GET_ROOM_MESSAGES}/${roomId}`,
        { withCredentials: true }
      );
      if (response.data.success) {
        setMessages(response.data.messages || []);
      }
    } catch (error) {
      console.error("Failed to fetch room messages:", error);
      toast.error("Failed to load messages");
    } finally {
      setLoadingMessages(false);
    }
  };

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedRoom || !user || !socket) return;

    setSendingMessage(true);
    const tempMessageId = `temp_${Date.now()}`;
    const tempMessage = {
      _id: tempMessageId,
      sender: {
        _id: user._id,
        userName: user.userName,
        userImage: user.userImage
      },
      room: selectedRoom._id,
      messageType: 'text',
      content: newMessage,
      createdAt: new Date(),
      isTemp: true
    };

    setMessages(prev => [...prev, tempMessage]);
    setNewMessage('');
    
    const truncatedMessage = newMessage.length > 30 ? newMessage.substring(0, 30) + '...' : newMessage;
    updateRoomLastMessage(selectedRoom._id, {
      content: truncatedMessage,
      createdAt: new Date(),
      _id: tempMessageId
    });

    socket.emit('sendMessage', {
      roomId: selectedRoom._id,
      content: newMessage,
      messageType: 'text',
      senderId: user._id
    });
  };

  const handleImageUpload = async (file) => {
    if (!file || !selectedRoom || !user || !socket) return;
    setUploadingImage(true);
    const tempMessageId = `temp_image_${Date.now()}`;
    const tempMessage = {
      _id: tempMessageId,
      sender: {
        _id: user._id,
        userName: user.userName,
        userImage: user.userImage
      },
      room: selectedRoom._id,
      messageType: 'image',
      content: '',
      imageUrl: '',
      createdAt: new Date(),
      isTemp: true,
      isUploading: true
    };

    setMessages(prev => [...prev, tempMessage]);

    try {
      const formData = new FormData();
      formData.append('image', file);
      const uploadResponse = await axiosInstance.post(
        UPLOAD_MESSAGE_IMAGE,
        formData,
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (progressEvent) => {
            const progress = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setFileUploadProgress(progress);
          }
        }
      );

      if (uploadResponse.status === 200) {
        const imageUrl = uploadResponse.data.imageUrl;
        
        updateRoomLastMessage(selectedRoom._id, {
          content: 'Image',
          createdAt: new Date(),
          _id: tempMessageId
        });

        socket.emit('sendMessage', {
          roomId: selectedRoom._id,
          content: '',
          messageType: 'image',
          fileUrl: imageUrl,
          senderId: user._id
        });
      }
    } catch (error) {
      console.error("Failed to send image:", error);
      toast.error(error.response?.data?.message || "Failed to send image");
      setMessages(prev => prev.filter(msg => msg._id !== tempMessageId));
    } finally {
      setUploadingImage(false);
      setFileUploadProgress(0);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error("Please select an image file");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }
      handleImageUpload(file);
    }
    e.target.value = '';
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const handleSelectRoom = (room) => {
    setSelectedRoom(room);
    fetchRoomMessages(room._id);
    updateUrlWithRoom(room._id);
    setShowRoomMenu(null);
  };

  const handleDeleteRoom = async (roomId) => {
    await deleteSingleRoom(roomId);
    setShowRoomMenu(null);
    fetchUserRooms(user._id);
    setSelectedRoom(null);
    setMessages([]);
  };

  const isRoomAdmin = useCallback((room) => {
    if (!room || !user) return false;
    return room?.admin?._id === user._id;
  }, [user]);

  const formatTime = (timestamp) => {
    return moment(timestamp).format('h:mm A');
  };

  const formatDate = (timestamp) => {
    return moment(timestamp).format('MMM D, YYYY');
  };

  const getUserInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  const handleImageClick = (imageUrl) => {
    if (imageUrl) {
      window.open(`${import.meta.env.VITE_SERVER_URL}/${imageUrl}`, '_blank');
    }
  };

  const handleDownloadImage = async (imageUrl, e) => {
    e.stopPropagation();
    if (!imageUrl) return;

    try {
      const response = await axiosInstance.get(
        `${import.meta.env.VITE_SERVER_URL}/${imageUrl}`,
        {
          responseType: 'blob',
          withCredentials: true
        }
      );

      const blob = new Blob([response.data]);
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `chat-image-${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Failed to download image:", error);
      toast.error("Failed to download image");
    }
  };

  const truncateLastMessage = (message) => {
    if (!message) return 'No messages yet';
    if (message.length <= 35) return message;
    return message.substring(0, 35) + '...';
  };

  if (roomLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 pt-20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!Array.isArray(rooms) || rooms.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 pt-20">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="bg-gray-800 rounded-xl shadow-lg p-8 text-center">
            <h1 className="text-2xl font-bold text-white mb-4">No Chat Rooms</h1>
            <p className="text-gray-400 mb-6">
              You don't have any active chats yet. Contact a reporter to start a conversation.
            </p>
            <button
              onClick={() => navigate('/found')}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Browse Items
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700">
          <div className="flex h-[calc(100vh-180px)]">
            <div className="w-1/3 border-r border-gray-700 flex flex-col">
              <div className="p-6 border-b border-gray-700">
                <h1 className="text-2xl font-bold text-white">Messages</h1>
                <p className="text-gray-400 text-sm mt-1">Chat about found/lost items</p>
              </div>
              <div className="flex-1 overflow-y-auto">
                <div className="p-4">
                  <div className="relative mb-4">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search conversations..."
                      className="w-full pl-10 pr-10 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                    <div className="absolute left-3 top-2.5">
                      <FaSearch className="text-gray-400" />
                    </div>
                    {searchQuery && (
                      <button
                        onClick={clearSearch}
                        className="absolute right-3 top-2.5 text-gray-400 hover:text-white"
                      >
                        <FaTimes />
                      </button>
                    )}
                  </div>
                  
                  {filteredRooms.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <p>No conversations found</p>
                      <p className="text-sm mt-1">Try a different search term</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredRooms.map((room) => {
                        const otherMember = getOtherMember(room);
                        const lastMessage = room?.lastMessage?.content || '';
                        const isAdmin = isRoomAdmin(room);
                        return (
                          <div
                            key={room._id}
                            onClick={() => handleSelectRoom(room)}
                            className={`p-4 rounded-lg cursor-pointer transition-colors relative ${
                              selectedRoom?._id === room._id 
                                ? 'bg-blue-600/20 border border-blue-500/30' 
                                : 'hover:bg-gray-700/50'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center flex-1">
                                <Avatar className="w-12 h-12 border-2 border-gray-600">
                                  <AvatarImage 
                                    src={otherMember?.userImage ? 
                                      `${import.meta.env.VITE_SERVER_URL}/${otherMember.userImage}` : 
                                      undefined} 
                                    alt={otherMember?.userName || 'User'} 
                                  />
                                  <AvatarFallback className="bg-gray-700 text-gray-300">
                                    {getUserInitials(otherMember?.userName)}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="ml-3 flex-1 min-w-0">
                                  <h3 className="font-semibold text-white truncate">
                                    {otherMember?.userName || 'Unknown User'}
                                  </h3>
                                  <p className="text-sm text-gray-400 truncate mt-1">
                                    {truncateLastMessage(lastMessage)}
                                  </p>
                                  <div className="mt-1">
                                    <span className="text-xs px-2 py-1 bg-gray-700 rounded text-gray-300 truncate inline-block max-w-full">
                                      {room?.item?.title || 'Item'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-400 whitespace-nowrap">
                                  {room?.updatedAt ? formatDate(room.updatedAt) : ''}
                                </span>
                                {isAdmin && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setShowRoomMenu(showRoomMenu === room._id ? null : room._id);
                                    }}
                                    className="text-gray-400 hover:text-white p-1 flex-shrink-0"
                                  >
                                    <FaTrash className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                            {showRoomMenu === room._id && (
                              <div 
                                ref={roomMenuRef}
                                className="absolute right-4 top-12 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-10 min-w-[120px]"
                              >
                                <button
                                  onClick={() => handleDeleteRoom(room._id)}
                                  className="w-full px-4 py-2 text-left text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg"
                                >
                                  Delete Room
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="w-2/3 flex flex-col">
              {selectedRoom ? (
                <>
                  <div className="p-4 border-b border-gray-700 flex items-center justify-between bg-gray-900/50">
                    <div className="flex items-center">
                      <Avatar className="w-10 h-10 border-2 border-gray-600 mr-3">
                        <AvatarImage 
                          src={getOtherMember(selectedRoom)?.userImage ? 
                            `${import.meta.env.VITE_SERVER_URL}/${getOtherMember(selectedRoom).userImage}` : 
                            undefined} 
                          alt={getOtherMember(selectedRoom)?.userName || 'User'} 
                        />
                        <AvatarFallback className="bg-gray-700 text-gray-300">
                          {getUserInitials(getOtherMember(selectedRoom)?.userName)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h2 className="font-semibold text-white">
                          {getOtherMember(selectedRoom)?.userName || 'Unknown User'}
                        </h2>
                        <p className="text-sm text-gray-400">
                          {selectedRoom?.item?.type === 'lost' ? 'Lost Item' : 'Found Item'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full border border-blue-500/30 truncate max-w-[200px]">
                        {selectedRoom?.item?.title || 'Item'}
                      </span>
                    </div>
                  </div>
                  <div 
                    ref={messagesContainerRef}
                    className="flex-1 overflow-y-auto p-6 bg-gray-900/30"
                  >
                    {loadingMessages ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-gray-400">
                        <p>No messages yet</p>
                        <p className="text-sm mt-2">Start the conversation!</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {messages.map((message) => {
                          const isMe = message.sender?._id === user?._id;
                          const isTemp = message.isTemp;
                          const isUploading = message.isUploading;
                          return (
                            <div
                              key={message._id}
                              className={`flex ${isMe ? 'justify-end' : 'justify-start'} ${isTemp ? 'opacity-70' : ''}`}
                            >
                              <div className={`max-w-xs lg:max-w-md ${isMe ? 'ml-auto' : 'mr-auto'}`}>
                                {!isMe && (
                                  <div className="flex items-center mb-1">
                                    <span className="text-xs text-gray-400 truncate max-w-[180px]">
                                      {message.sender?.userName}
                                    </span>
                                  </div>
                                )}
                                <div className={`rounded-2xl px-4 py-3 break-words ${
                                  isMe 
                                    ? 'bg-blue-600 text-white rounded-br-none' 
                                    : 'bg-gray-700 text-gray-100 rounded-bl-none'
                                }`}>
                                  {message.messageType === 'image' ? (
                                    <div className="relative">
                                      {isUploading ? (
                                        <div className="w-full h-48 flex flex-col items-center justify-center bg-gray-800 rounded-lg">
                                          <FaSpinner className="w-8 h-8 animate-spin text-blue-400 mb-2" />
                                          <p className="text-sm text-gray-300">Uploading {fileUploadProgress}%</p>
                                        </div>
                                      ) : message.imageUrl ? (
                                        <div className="relative">
                                          <img 
                                            src={`${import.meta.env.VITE_SERVER_URL}/${message.imageUrl}`} 
                                            alt="Shared" 
                                            className="rounded-lg w-full h-48 object-cover cursor-pointer"
                                            onClick={() => handleImageClick(message.imageUrl)}
                                            onError={(e) => {
                                              e.target.src = 'https://via.placeholder.com/400x300/374151/FFFFFF?text=Image+Error';
                                            }}
                                          />
                                          <div className="absolute bottom-2 right-2 flex gap-1">
                                            <button
                                              onClick={(e) => handleDownloadImage(message.imageUrl, e)}
                                              className="bg-black/70 text-white p-1.5 rounded hover:bg-black/90"
                                              title="Download"
                                            >
                                              <FaDownload className="w-3 h-3" />
                                            </button>
                                            <button
                                              onClick={() => handleImageClick(message.imageUrl)}
                                              className="bg-black/70 text-white p-1.5 rounded hover:bg-black/90"
                                              title="Open in new tab"
                                            >
                                              <FaExternalLinkAlt className="w-3 h-3" />
                                            </button>
                                          </div>
                                          <div className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                                            Image
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="w-full h-48 flex items-center justify-center bg-gray-800 rounded-lg">
                                          <p className="text-gray-300">Image loading...</p>
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="flex items-center">
                                      <p className="text-sm whitespace-pre-wrap break-words overflow-hidden">{message.content}</p>
                                      {isTemp && (
                                        <FaSpinner className="w-3 h-3 animate-spin ml-2 flex-shrink-0" />
                                      )}
                                    </div>
                                  )}
                                </div>
                                <div className={`flex items-center text-xs mt-1 ${
                                  isMe ? 'justify-end' : 'justify-start'
                                }`}>
                                  <span className="text-gray-400">{formatTime(message.createdAt)}</span>
                                  {isTemp && (
                                    <span className="ml-1 text-gray-500 text-xs">Sending...</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                        <div ref={messagesEndRef} />
                      </div>
                    )}
                  </div>
                  <div className="p-4 border-t border-gray-700 bg-gray-900/50">
                    <div className="flex items-center">
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileSelect}
                      />
                      <button 
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingImage || !selectedRoom}
                        className="p-3 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg mr-2 disabled:opacity-50 relative flex-shrink-0"
                      >
                        {uploadingImage ? (
                          <>
                            <FaSpinner className="w-5 h-5 animate-spin" />
                            {fileUploadProgress > 0 && (
                              <div className="absolute -top-1 -right-1 w-6 h-6 bg-gray-800 rounded-full flex items-center justify-center text-xs">
                                {fileUploadProgress}%
                              </div>
                            )}
                          </>
                        ) : (
                          <FaImage className="w-5 h-5" />
                        )}
                      </button>
                      <div className="flex-1 relative">
                        <textarea
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyPress={handleKeyPress}
                          placeholder="Type your message here..."
                          disabled={!selectedRoom || sendingMessage}
                          className="w-full pl-4 pr-12 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none disabled:opacity-50 break-words min-h-[44px] max-h-[120px]"
                          rows="1"
                        />
                        <button
                          onClick={handleSendMessage}
                          disabled={!newMessage.trim() || !selectedRoom || sendingMessage}
                          className="absolute right-2 top-2 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50 flex-shrink-0"
                        >
                          {sendingMessage ? (
                            <FaSpinner className="w-5 h-5 animate-spin" />
                          ) : (
                            <IoMdSend className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-400">
                  <p>Select a chat to start messaging</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
