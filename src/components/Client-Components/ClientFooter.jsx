import { FaSearch, FaPlus, FaHome, FaUser, FaSignInAlt, FaUserPlus, FaShieldAlt, FaHeadset } from 'react-icons/fa';
import { Link } from 'react-router';
import { useAppStore } from '@/store';

const Footer = () => {
  const { user } = useAppStore();
  
  return (
    <footer className="bg-gray-900 text-white border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <img 
                src="/images/logo.png" 
                alt="SmartFinder Logo" 
                className="h-10 w-auto"
              />
              <span className="text-2xl font-bold text-white">SmartFinder</span>
            </Link>
            <p className="text-gray-400 text-sm">
              Connecting lost items with their owners through smart technology and community support.
            </p>
            <div className="flex items-center gap-4 pt-4">
              <div className="flex items-center gap-2">
                <FaShieldAlt className="text-green-400" />
                <span className="text-xs text-gray-400">Secure Platform</span>
              </div>
              <div className="flex items-center gap-2">
                <FaHeadset className="text-blue-400" />
                <span className="text-xs text-gray-400">24/7 Support</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Quick Links</h3>
            <ul className="space-y-3">
              {!user ? (
                <>
                  <li>
                    <Link 
                      to="/login" 
                      className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                    >
                      <FaSignInAlt />
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link 
                      to="/signup" 
                      className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                    >
                      <FaUserPlus />
                      Sign Up
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link 
                      to="/profile" 
                      className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                    >
                      <FaUser />
                      My Profile
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link 
                  to="/lost" 
                  className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                >
                  <FaSearch className="text-red-400" />
                  Report Lost
                </Link>
              </li>
              <li>
                <Link 
                  to="/found" 
                  className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                >
                  <FaPlus className="text-green-400" />
                  Report Found
                </Link>
              </li>
              <li>
                <Link 
                  to="/" 
                  className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                >
                  <FaHome />
                  Home
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Support</h3>
            <ul className="space-y-3">
              <li>
                <Link 
                  to="/howitworks" 
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  How It Works
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Contact Info</h3>
            <div className="space-y-3">
              <p className="text-gray-400">
                Have questions or need help?
              </p>
              <div className="pt-2">
                <p className="text-sm text-gray-500">
                  Email: support@smartfinder.com
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Phone: +1 (555) 123-4567
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-500 text-sm text-center md:text-left">
              © {new Date().getFullYear()} SmartFinder. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;