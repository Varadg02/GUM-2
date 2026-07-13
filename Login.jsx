import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogoPlaceholder } from '../assets/logo';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const result = await login(username, password);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.message || 'Invalid credentials. Please try again.');
      }
    } catch (err) {
      setError('An error occurred during login. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-radial from-[#136647] via-[#0A412C] to-[#042619] p-4 relative overflow-hidden">
      
      {/* Background Decorative Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-80 h-80 rounded-full bg-saffron/10 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-80 h-80 rounded-full bg-orange-500/10 blur-3xl pointer-events-none"></div>

      <div className="bg-white/95 backdrop-blur-lg p-8 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-white/20 w-full max-w-md z-10 animate-fade-in-up">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4 transition-transform duration-500 hover:scale-105">
            <LogoPlaceholder className="w-24 h-24 border-3 border-orange-100 shadow-xl" />
          </div>
          <h1 className="text-2xl font-black text-primary-green tracking-tight font-heading">
            Moraj Ganesh Utsav Mandal
          </h1>
          <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mt-1.5 flex items-center justify-center">
            <span>बाप्पा माझा पर्वणीचा राजा</span>
            <span className="ml-1 text-sm text-green-700">🌿</span>
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-5 text-sm font-medium animate-fade-in" role="alert">
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="username" className="block text-gray-700 text-xs font-bold mb-1.5 uppercase tracking-wide">
              Username
            </label>
            <input
              type="text"
              id="username"
              placeholder="Enter your login ID"
              className="w-full p-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-green transition-all duration-300 disabled:bg-gray-50 text-gray-800 font-semibold"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-gray-700 text-xs font-bold mb-1.5 uppercase tracking-wide">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                placeholder="••••••••"
                className="w-full p-3.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-green pr-11 transition-all duration-300 disabled:bg-gray-50 text-gray-800 font-semibold"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center focus:outline-none disabled:opacity-50 text-xl"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <div className="pt-3">
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-primary-green to-emerald-800 hover:from-emerald-800 hover:to-green-900 text-white font-extrabold py-3.5 px-4 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg active:scale-[0.98] disabled:bg-gray-400 disabled:cursor-not-allowed flex justify-center items-center h-12 text-sm tracking-wide uppercase"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  <span>Logging in...</span>
                </div>
              ) : 'LOG IN'}
            </button>
          </div>
        </form>

        <div className="mt-8 text-center text-gray-400 text-[10px] font-bold uppercase tracking-widest">
          Version 1.0.0
        </div>
      </div>
    </div>
  );
};

export default Login;