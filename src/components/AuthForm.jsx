import { useState } from "react"
import { motion } from "framer-motion"
import { FiMail, FiLock, FiEye, FiEyeOff, FiUser, FiX } from "react-icons/fi"
import { IoSearchOutline } from "react-icons/io5"
import { FcGoogle } from "react-icons/fc"
import { useNavigate } from "react-router"
import signupValidation, { signinValidation } from "@/Form-Validation/Auth-Form"
import { handleGoogle } from "@/services/googleLogin"

export default function AuthForm({
  fields = [],
  submitText = "Submit",
  onSubmit,
  pageType = "login"
}) {
  const navigate = useNavigate()

  const initialData = {}
  fields.forEach(f => (initialData[f.name] = ""))

  const [data, setData] = useState(initialData)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [showPasswordFields, setShowPasswordFields] = useState({})
  const [acceptTerms, setAcceptTerms] = useState(false)

  const [errors, setErrors] = useState({})   
  const handleChange = (e) => {
    const { name, value } = e.target
    setData((prev) => ({ ...prev, [name]: value }))
  }

  const togglePassword = (name) => {
    setShowPasswordFields((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  const handleFormSubmit = (e) => {
    e.preventDefault()

    const validationErrors =
      pageType === "signup"
        ? signupValidation(data)
        : signinValidation(data)

    setErrors(validationErrors)

    if (Object.values(validationErrors).some(err => err !== "")) {
      return
    }

    setLoading(true)
    onSubmit(data, setLoading)
  }

  const handleGoogleLogin = async () => {
    setGoogleLoading(true)
    try {
      await handleGoogle()
    } catch (error) {
      console.error("Google login error:", error)
      setErrors(prev => ({ ...prev, google: "Google login failed. Please try again." }))
    } finally {
      setGoogleLoading(false)
    }
  }

  const getIcon = (type) => {
    switch (type) {
      case "email":
        return <FiMail className="absolute left-4 top-3.5 text-gray-400" size={18} />
      case "password":
        return <FiLock className="absolute left-4 top-3.5 text-gray-400" size={18} />
      case "text":
        return <FiUser className="absolute left-4 top-3.5 text-gray-400" size={18} />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4
                    bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-900
                    relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('/images/authbg.jpg')] bg-cover bg-center opacity-20"></div>

      <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10"></div>
      <div className="absolute bottom-20 right-10 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-md z-10"
      >
        <div className="border border-blue-400 rounded-2xl p-8 bg-gradient-to-b from-slate-800/60 via-slate-800/40 to-slate-900/60 backdrop-blur-xl relative">

          <button
            type="button"
            onClick={() => navigate("/")}
            className="absolute cursor-pointer top-4 right-4 text-gray-400 hover:text-white transition"
          >
            <FiX size={24} />
          </button>

          <div className="flex justify-center mb-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center p-2">
                <IoSearchOutline size={28} color="white" />
              </div>
              <span className="text-white text-xl font-bold">SmartFinder</span>
            </div>
          </div>

          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">
              {pageType === "signup" ? "Create New Account" : "Welcome Back"}
            </h1>
            <p className="text-gray-400 text-sm">
              {pageType === "signup"
                ? "Join us to get started"
                : "Sign in to your account to continue"}
            </p>
          </div>

          {pageType === "login" && (
            <>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleLoading}
                className="w-full py-3 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold rounded-lg transition disabled:opacity-70 mb-6 flex items-center justify-center gap-3"
              >
                {googleLoading ? (
                  <div className="w-5 h-5 border-2 border-gray-600 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <FcGoogle size={20} />
                    Continue with Google
                  </>
                )}
              </motion.button>

              <div className="flex items-center my-6">
                <div className="flex-1 h-px bg-gray-600"></div>
                <span className="px-4 text-gray-400 text-sm">Or continue with</span>
                <div className="flex-1 h-px bg-gray-600"></div>
              </div>

              {errors.google && (
                <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg">
                  <p className="text-red-300 text-sm text-center">{errors.google}</p>
                </div>
              )}
            </>
          )}

          <form onSubmit={handleFormSubmit} className="space-y-5">
            {fields.map((field, idx) => (
              <div key={idx}>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  {field.label}
                </label>

                <div className="relative">
                  {getIcon(field.type)}

                  <input
                    type={
                      field.type === "password"
                        ? showPasswordFields[field.name]
                          ? "text"
                          : "password"
                        : field.type
                    }
                    name={field.name}
                    value={data[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    className="w-full pl-12 pr-12 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />

                  {field.type === "password" && field.showToggleIcon && (
                    <button
                      type="button"
                      onClick={() => togglePassword(field.name)}
                      className="absolute right-4 top-3.5 text-gray-400 hover:text-gray-300 transition cursor-pointer"
                    >
                      {showPasswordFields[field.name]
                        ? <FiEyeOff size={18} />
                        : <FiEye size={18} />}
                    </button>
                  )}
                </div>

                {errors[field.name] && errors[field.name] !== "" && (
                  <p className="text-red-400 text-xs mt-1">{errors[field.name]}</p>
                )}

                {pageType === "login" && field.type === "password" && (
                  <div className="text-right mt-1">
                    <button
                    type="button"
                      onClick={()=>navigate('/reset-email-verify')}
                      className="text-blue-400 hover:text-blue-300 text-sm cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}
              </div>
            ))}

            {pageType === "signup" && (
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="terms"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="w-4 h-4 accent-blue-500 cursor-pointer"
                />
                <label htmlFor="terms" className="text-gray-300 text-sm">
                  I accept the{" "}
                  <a href="/terms" className="text-blue-400 hover:text-blue-300 cursor-pointer">
                    Terms and Conditions
                  </a>
                </label>
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading || (pageType === "signup" && !acceptTerms)}
              className="w-full py-3 cursor-pointer bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition disabled:opacity-70"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  {submitText}...
                </div>
              ) : (
                submitText
              )}
            </motion.button>
          </form>

          <div className="text-center mt-6">
            {pageType === "signup" ? (
              <p className="text-gray-400 text-sm">
                Already have an account?{" "}
                <button type="button" onClick={()=>navigate("/login")} className="text-blue-400 hover:text-blue-300 cursor-pointer">
                  Sign In
                </button>
              </p>
            ) : (
              <p className="text-gray-400 text-sm">
                Don't have an account?{" "}
                <button type="button" onClick={()=>navigate("/signup")} className="text-blue-400 hover:text-blue-300 cursor-pointer">
                  sign Up
                </button>
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}