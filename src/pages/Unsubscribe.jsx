import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Unsubscribe = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check if there's a message from URL (from email link redirect)
    const urlMessage = searchParams.get('message');
    const unsubscribed = searchParams.get('unsubscribed');
    
    if (urlMessage) {
      setMessage(decodeURIComponent(urlMessage));
      setIsSuccess(unsubscribed === 'true');
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      setMessage('Please enter your email address');
      setIsSuccess(false);
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      // Direct GET request to unsubscribe endpoint (same as email link)
      window.location.href = `${API_URL}/newsletter/unsubscribe?email=${encodeURIComponent(email)}`;
    } catch (error) {
      setMessage('Failed to unsubscribe. Please try again.');
      setIsSuccess(false);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Unsubscribe from Newsletter
            </h2>
            <p className="text-gray-600">
              We're sorry to see you go. Enter your email below to unsubscribe.
            </p>
          </div>

          {message && (
            <div className={`mb-6 p-4 rounded-lg ${
              isSuccess 
                ? 'bg-green-100 border border-green-400 text-green-800' 
                : 'bg-red-100 border border-red-400 text-red-800'
            }`}>
              <p className="text-sm">{message}</p>
              {isSuccess && (
                <button
                  onClick={() => navigate('/')}
                  className="mt-3 text-sm font-medium underline"
                >
                  Return to Homepage
                </button>
              )}
            </div>
          )}

          {!isSuccess && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Unsubscribing...' : 'Unsubscribe'}
              </button>

              <button
                type="button"
                onClick={() => navigate('/')}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-3 px-4 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </form>
          )}

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              By unsubscribing, you will no longer receive our newsletter emails. 
              You can always resubscribe later if you change your mind.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Unsubscribe;
