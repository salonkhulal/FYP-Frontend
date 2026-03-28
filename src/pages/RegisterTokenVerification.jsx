import { axiosInstance } from '@/services/axiosService';
import React, { useState, useRef, useEffect } from 'react';
import { FaCheckCircle, FaArrowLeft, FaRedo } from 'react-icons/fa';
import { useLocation,useNavigate } from 'react-router';
import { toast } from 'sonner';
import { CREATE_USER_ENDPOINT, RESEND_CODE_ENDPOINT } from '../routes/backend_endpoints';

const RegisterTokenVerification = () => {
  const [verificationCode, setVerificationCode] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [isResending, setIsResending] = useState(false); 
  const inputRefs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location?.state?.email || '';

  useEffect(()=>{
    if(!email){
      navigate(-1);
    }
  },[email, navigate]);


  const handleInputChange = (index, value) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newCode = [...verificationCode];
      newCode[index] = value;
      setVerificationCode(newCode);

      if (value && index < 5) {
        inputRefs.current[index + 1].focus();
      }
    }
  };


  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !verificationCode[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text');
    const numbers = pastedData.replace(/\D/g, '').split('').slice(0, 6);

    if (numbers.length === 6) {
      setVerificationCode(numbers);
      inputRefs.current[5].focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const code = verificationCode.join('');
    try{
      const response = await axiosInstance.post(CREATE_USER_ENDPOINT, { email, token: code });
      if(response.status===201){
        setIsVerified(true);
        toast.success(response?.data?.message || "Verification successful!");
      }
    }
    catch(error){
      console.log("Verification error:", error);
      toast.error(error?.response?.data?.message || "Verification failed. Please try again.");
    }
    
    
  };

  const handleResendCode = async () => {
    setIsResending(true);

    try {
      const response = await axiosInstance.patch(RESEND_CODE_ENDPOINT, { email });
      
      if (response.status === 200) {
        toast.success(response?.data?.message || "Verification code resent successfully!");
      }
    } catch (error) {
      console.log("Error resending code:", error);
      toast.error(error?.response?.data?.message || "Failed to resend verification code. Please try again.");
    } finally {
      setIsResending(false); // Enable button again
      setVerificationCode(['', '', '', '', '', '']);
      setIsVerified(false);
      inputRefs.current[0].focus();
    }
  };

  const isCodeComplete = verificationCode.every(digit => digit !== '');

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
        <div className="bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-700">
          
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              {isVerified ? (
                <FaCheckCircle className="text-green-400 text-4xl" />
              ) : (
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-lg">✓</span>
                </div>
              )}
            </div>
            
            <h1 className="text-2xl font-bold text-white mb-2">
              {isVerified ? 'Verification Successful!' : 'Verify Your Account'}
            </h1>
            
            <p className="text-gray-300">
              {isVerified 
                ? 'Your account has been successfully verified. You can now access all features.'
                : 'We sent a 6-digit verification code to your email. Enter it below.'
              }
            </p>
          </div>

          {!isVerified ? (
            <>
              <form onSubmit={handleVerify} className="mb-6">
                <div className="flex justify-between gap-2 mb-6">
                  {verificationCode.map((digit, index) => (
                    <input
                      key={index}
                      ref={el => inputRefs.current[index] = el}
                      type="text"
                      inputMode="numeric"
                      maxLength="1"
                      value={digit}
                      onChange={(e) => handleInputChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      onPaste={handlePaste}
                      className="w-12 h-12 text-center text-white text-xl font-semibold bg-gray-700 border-2 border-gray-600 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500 transition-colors"
                      autoFocus={index === 0}
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={!isCodeComplete || isLoading}
                  className={`w-full py-3 px-4 rounded-lg cursor-pointer font-semibold transition-all ${
                    isCodeComplete && !isLoading
                      ? 'bg-blue-600 hover:bg-blue-700 text-white transform hover:scale-105'
                      : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Verifying...
                    </div>
                  ) : (
                    'Verify Account'
                  )}
                </button>
              </form>

              <div className="text-center">
                <p className="text-gray-400 mb-4">Didn't receive the code?</p>

                <button
                  onClick={handleResendCode}
                  disabled={isResending}
                  className={`flex items-center justify-center cursor-pointer mx-auto transition-colors ${
                    isResending
                      ? 'text-gray-500 cursor-not-allowed'
                      : 'text-blue-400 hover:text-blue-300 cursor-pointer'
                  }`}
                >
                  {isResending ? (
                    <div className="flex items-center">
                      <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mr-2"></div>
                      Sending...
                    </div>
                  ) : (
                    <>
                      <FaRedo className="mr-2" />
                      Resend Verification Code
                    </>
                  )}
                </button>
              </div>
            </>
          ) : (
            <div className="text-center">
              <div className="bg-green-900/30 border border-green-700 rounded-lg p-4 mb-6">
                <p className="text-green-300">
                  Your email has been successfully verified. You can now enjoy all features of our platform.
                </p>
              </div>
              
              <div className="flex gap-4">
                <button
                  onClick={() => window.location.href = '/login'}
                  className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center"
                >
                  <FaArrowLeft className="mr-2" />
                  Back to Login
                </button>
              </div>
            </div>
          )}

          {!isVerified && (
            <div className="mt-6 p-4 bg-gray-700 rounded-lg">
              <h3 className="text-white font-semibold mb-2">Need help?</h3>
              <p className="text-gray-400 text-sm">
                Check your spam folder if you don't see the email. The code will expire in 2 minutes.
              </p>
            </div>
          )}
        </div>

        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/signup')}
            className="text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            ← Back to Registration
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegisterTokenVerification;
