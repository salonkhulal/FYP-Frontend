import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { FaLock, FaEye, FaEyeSlash, FaCheckCircle } from 'react-icons/fa';
import { resetPasswordValidation } from '@/Form-Validation/Auth-Form';
import { axiosInstance } from '@/services/axiosService';
import { CHECK_RESET_TOKEN, RESET_PASSWORD } from '@/routes/backend_endpoints';
import { toast } from 'sonner';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: '',
    verificationCode: token || ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isCodeValid, setIsCodeValid] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (token) {
      verifyCode(token);
    } else {
      setIsCodeValid(false);
    }
  }, [token]);

  const verifyCode = async (code) => {
    try {
      const response = await axiosInstance.post(CHECK_RESET_TOKEN,{resetToken:code});
      if (response.status === 200) {
        setIsCodeValid(true);
      } else {
        setIsCodeValid(false);
      }
    } catch (error) {
      setIsCodeValid(false);
    }
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  const validationErrors = resetPasswordValidation(formData);

  if (!formData.verificationCode) {
    validationErrors.verificationCode = "Verification code is required";
  }

  setErrors(validationErrors);

  if (!validationErrors?.newPassword && !validationErrors?.confirmPassword) {
    setIsLoading(true);

    try {
      const response = await axiosInstance.post(RESET_PASSWORD, {
        newPassword: formData?.newPassword,
        resetToken: formData?.verificationCode
      });

      if (response?.status === 200) {
        setIsSubmitted(true);
        toast.success(response?.data?.message || "Password reset successful!");
      }
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.message || "Failed to reset password.");
    } finally {
      setIsLoading(false);
    }
  }
};


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleBackToLogin = () => {
    navigate('/login');
  };

  if (isCodeValid === false) {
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
          <div className="bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-700 text-center">
            <FaCheckCircle className="text-red-400 text-4xl mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white mb-2">Invalid Reset Link</h1>
            <p className="text-gray-300 mb-6">This password reset link is invalid or has expired.</p>
            <button
              onClick={handleBackToLogin}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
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
          <div className="bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-700 text-center">
            <FaCheckCircle className="text-green-400 text-4xl mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white mb-2">Password Reset Successful!</h1>
            <p className="text-gray-300 mb-6">Your password has been successfully reset. You can now login with your new password.</p>
            <button
              onClick={handleBackToLogin}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors cursor-pointer"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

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
            ← Back to Login
          </button>
        </div>

        <div className="bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-700">
          
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <FaLock className="text-blue-400 text-4xl" />
            </div>
            
            <h1 className="text-2xl font-bold text-white mb-2">Reset Your Password</h1>
            
            <p className="text-gray-300">
              Enter your new password and confirm it
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div>
              <label className="block text-white font-medium mb-2">
                Verification Code
              </label>
              <input
                type="text"
                name="verificationCode"
                value={formData.verificationCode}
                onChange={handleInputChange}
                placeholder="Enter verification code"
                className={`w-full px-4 py-3 bg-gray-700 border ${
                  errors.verificationCode ? 'border-red-500' : 'border-gray-600'
                } rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors`}
                disabled={isCodeValid !== null}
              />
              {errors.verificationCode && (
                <p className="text-red-400 text-sm mt-1">{errors.verificationCode}</p>
              )}
            </div>

            <div>
              <label className="block text-white font-medium mb-2">
                New Password
              </label>
              <div className="relative">
                <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type={showNewPassword ? "text" : "password"}
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleInputChange}
                  placeholder="Enter new password"
                  className={`w-full pl-10 pr-10 py-3 bg-gray-700 border ${
                    errors.newPassword ? 'border-red-500' : 'border-gray-600'
                  } rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors`}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.newPassword && (
                <p className="text-red-400 text-sm mt-1">{errors.newPassword}</p>
              )}
            </div>

            <div>
              <label className="block text-white font-medium mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Confirm new password"
                  className={`w-full pl-10 pr-10 py-3 bg-gray-700 border ${
                    errors.confirmPassword ? 'border-red-500' : 'border-gray-600'
                  } rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-red-400 text-sm mt-1">{errors.confirmPassword}</p>
              )}
            </div>

            <div className="bg-gray-700 rounded-lg p-4">
              <h3 className="text-white font-medium mb-2">Password Requirements:</h3>
              <ul className="text-gray-400 text-sm space-y-1">
                <li>• At least 8 characters long</li>
                <li>• One uppercase letter (A-Z)</li>
                <li>• One lowercase letter (a-z)</li>
                <li>• One number (0-9)</li>
                <li>• One special character (!@#$%^&*)</li>
              </ul>
            </div>

            {errors.form && (
              <div className="bg-red-900/30 border border-red-700 rounded-lg p-3">
                <p className="text-red-300 text-sm">{errors.form}</p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleBackToLogin}
                className="flex-1 py-3 px-4 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              
              <button
                type="submit"
                disabled={isLoading || !isCodeValid}
                className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all flex items-center justify-center cursor-pointer ${
                  !isLoading && isCodeValid
                    ? 'bg-blue-600 hover:bg-blue-700 text-white transform hover:scale-105'
                    : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Resetting...
                  </>
                ) : (
                  'Reset Password'
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="text-center mt-6">
          <p className="text-gray-400 text-sm">
            Remember your password?{' '}
            <button 
              onClick={handleBackToLogin} 
              className="text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
            >
              Login here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;