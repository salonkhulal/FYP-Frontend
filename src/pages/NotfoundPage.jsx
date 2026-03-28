import { FaExclamationTriangle, FaHome, FaSearch } from 'react-icons/fa';
import { useNavigate } from 'react-router';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 pt-20">
      <div className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="w-32 h-32 bg-red-500/20 rounded-full flex items-center justify-center">
                <FaExclamationTriangle className="w-16 h-16 text-red-400" />
              </div>
              <div className="absolute -top-2 -right-2 w-12 h-12 bg-red-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                404
              </div>
            </div>
          </div>
          
          <h1 className="text-4xl font-bold text-white mb-4">Page Not Found</h1>
          <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
            Oops! The page you're looking for seems to have wandered off. 
            It might have been moved, deleted, or perhaps it never existed.
          </p>
          
          <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 mb-8 max-w-md mx-auto">
            <div className="flex items-center justify-center gap-3 mb-4">
              <FaSearch className="w-5 h-5 text-blue-400" />
              <h3 className="text-lg font-semibold text-white">What could have happened?</h3>
            </div>
            <ul className="text-left text-gray-400 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>The page may have been moved or deleted</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>You might have typed the wrong URL</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>The page might be temporarily unavailable</span>
              </li>
            </ul>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <FaHome className="w-5 h-5" />
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
