import { RESET_PASSWORD_EMAIL } from '@/routes/backend_endpoints';
import { axiosInstance } from '@/services/axiosService';
import React, { useState } from 'react';
import { FaEnvelope, FaCheckCircle, FaArrowLeft, FaPaperPlane } from 'react-icons/fa';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

const EmailPage = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const navigate = useNavigate();

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setEmailError('');

    if (!email.trim()) {
      setEmailError('Email is required');
      return;
    }

    if (!validateEmail(email)) {
      setEmailError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);

    try {
      const response = await axiosInstance?.post(RESET_PASSWORD_EMAIL, { email });
      if(response.status === 200){
        toast.success(response?.data?.message || 'Verification email sent successfully!');
      }
      setIsSubmitted(true); 
    } catch (err) {
      console.log(err);
      toast.error(err?.response?.data?.message||'Failed to send verification email. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };


  const handleContactSupport = () => {

    alert('Contact support feature would open here');
  };
 const handleBackToLogin = () => {
    navigate('/login');
  };
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-900 pt-8 pb-8 px-4 relative">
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
      
      <div className="relative z-10 max-w-md mx-auto px-4 pt-20">
        
        <div className="mb-4">
          <button
            onClick={handleBackToLogin}
            className="flex items-center text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <FaArrowLeft className="mr-2" />
            Back to Login
          </button>
        </div>

        <div className="bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-700">
          
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              {isSubmitted ? (
                <FaCheckCircle className="text-green-400 text-4xl" />
              ) : (
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                  <FaEnvelope className="text-white text-xl" />
                </div>
              )}
            </div>
            
            <h1 className="text-2xl font-bold text-white mb-2">
              {isSubmitted ? 'Check Your Email!' : 'Email Verification'}
            </h1>
            
            <p className="text-gray-300">
              {isSubmitted 
                ? `We've sent a verification link to ${email}. Please check your inbox and click the link to continue.`
                : 'Enter your email address to receive a verification link.'
              }
            </p>
          </div>

          {!isSubmitted ? (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-white font-medium mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailError('');
                      }}
                      placeholder="Enter your email address"
                      className={`w-full pl-10 pr-4 py-3 bg-gray-700 border ${
                        emailError ? 'border-red-500' : 'border-gray-600'
                      } rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors`}
                    />
                  </div>
                  {emailError && (
                    <p className="text-red-400 text-sm mt-1">{emailError}</p>
                  )}
                </div>

                {error && (
                  <div className="bg-red-900/30 border border-red-700 rounded-lg p-3">
                    <p className="text-red-300 text-sm">{error}</p>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleBackToLogin}
                    className="flex-1 py-3 px-4 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  
                  <button
                    type="submit"
                    disabled={isLoading || !email.trim()}
                    className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all flex items-center justify-center cursor-pointer ${
                      !isLoading && email.trim()
                        ? 'bg-blue-600 hover:bg-blue-700 text-white transform hover:scale-105'
                        : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <FaPaperPlane className="mr-2" />
                        Send Email
                      </>
                    )}
                  </button>
                </div>
              </form>

              <div className="mt-6 p-4 bg-gray-700 rounded-lg">
                <h3 className="text-white font-semibold mb-2">What happens next?</h3>
                <ul className="text-gray-400 text-sm space-y-1">
                  <li>• You'll receive an email with a verification link</li>
                  <li>• Click the link to verify your email address</li>
                  <li>• The link will expire in 24 hours</li>
                  <li>• Check your spam folder if you don't see it</li>
                </ul>
              </div>
            </>
          ) : (
            <div className="space-y-6">

              <div className="bg-green-900/30 border border-green-700 rounded-lg p-4">
                <div className="flex items-start">
                  <FaCheckCircle className="text-green-400 mt-1 mr-3 flex-shrink-0" />
                  <div>
                    <h3 className="text-green-300 font-semibold mb-1">Email Sent Successfully!</h3>
                    <p className="text-green-300 text-sm">
                      We've sent a verification link to <span className="font-semibold">{email}</span>. 
                      Please check your inbox and click the link to complete the verification process.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-4">
                <h4 className="text-white font-medium mb-2">If you don't see the email:</h4>
                <ul className="text-gray-300 text-sm space-y-1">
                  <li>• Check your spam or junk folder</li>
                  <li>• Make sure you entered the correct email address</li>
                  <li>• Wait a few minutes and try again</li>
                  <li>• Contact support if you continue to have issues</li>
                </ul>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleBackToLogin}
                  className="w-full py-3 px-4 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors flex items-center justify-center cursor-pointer"
                >
                  <FaArrowLeft className="mr-2" />
                  Back to Login
                </button>
              </div>
            </div>
          )}
        </div>

        {!isSubmitted && (
          <div className="text-center mt-6">
            <p className="text-gray-400 text-sm">
              Having trouble?{' '}
              <button 
                onClick={handleContactSupport} 
                className="text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
              >
                Contact Support
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailPage;