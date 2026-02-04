// client/frontend/src/components/widgets/NewsletterWidget.jsx

import { useState, useEffect } from 'react';
import { frontendAPI } from '../../services/api';

const NewsletterWidget = ({ className = '' }) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [showUnsubscribeModal, setShowUnsubscribeModal] = useState(false);
  const [subscribedEmail, setSubscribedEmail] = useState('');

  useEffect(() => {
    // Check if user has already subscribed - verify with backend
    const checkSubscription = async () => {
      const storedEmail = localStorage.getItem('newsletter_email');
      if (storedEmail) {
        setSubscribedEmail(storedEmail);
        try {
          const response = await frontendAPI.checkNewsletterStatus(storedEmail);
          if (response.data.subscribed) {
            setIsSubscribed(true);
            setMessage({ 
              type: 'success', 
              text: 'You are already subscribed to our newsletter!' 
            });
          } else {
            // Subscription no longer exists (deleted by admin or unsubscribed)
            localStorage.removeItem('newsletter_subscribed');
            localStorage.removeItem('newsletter_email');
            setIsSubscribed(false);
            setSubscribedEmail('');
          }
        } catch (error) {
          console.error('Failed to check subscription status:', error);
          // On error, keep the local state
        }
      }
    };
    
    checkSubscription();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      setMessage({ type: 'error', text: 'Please enter your email' });
      return;
    }

    try {
      setLoading(true);
      setMessage({ type: '', text: '' });

      const response = await frontendAPI.subscribeNewsletter({ email, name, source: 'website' });

      if (response.data.success) {
        setMessage({ 
          type: 'success', 
          text: response.data.message || 'Please check your email to confirm subscription.' 
        });
        const subscribedEmailValue = email;
        setEmail('');
        setName('');
        // Mark as subscribed in localStorage
        localStorage.setItem('newsletter_subscribed', 'true');
        localStorage.setItem('newsletter_email', subscribedEmailValue);
        setSubscribedEmail(subscribedEmailValue);
        setIsSubscribed(true);
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to subscribe. Please try again.';
      setMessage({ 
        type: 'error', 
        text: errorMsg
      });
      // If already subscribed, mark as such
      if (errorMsg.includes('already subscribed')) {
        locSubscribedEmail(email);
        setalStorage.setItem('newsletter_subscribed', 'true');
        localStorage.setItem('newsletter_email', email);
        setIsSubscribed(true);
      }
    } finally {
      setLoading(false);
    }
  };
const handleUnsubscribe = async () => {
    try {
      setLoading(true);
      // Redirect to unsubscribe endpoint which will handle the status change
      window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/newsletter/unsubscribe?email=${encodeURIComponent(subscribedEmail)}`;
    } catch (error) {
      console.error('Unsubscribe error:', error);
      setMessage({ 
        type: 'error', 
        text: 'Failed to unsubscribe. Please try again.' 
      });
      setLoading(false);
      setShowUnsubscribeModal(false);
    }
  };

  // If already subscribed, show thank you message
  if (isSubscribed) {
    return (
      <>
        <div className={`bg-gradient-to-br from-green-600 to-green-700 p-6 rounded-lg shadow-lg ${className}`}>
          <div className="text-center text-white">
            <div className="text-5xl mb-3">✅</div>
            <h3 className="font-heading text-2xl font-bold mb-2">
              You're Subscribed!
            </h3>
            <p className="text-white/90 text-sm mb-4">
              Thank you for subscribing to our newsletter. You'll receive the latest updates in your inbox.
            </p>
            <button
              onClick={() => setShowUnsubscribeModal(true)}
              className="mt-2 px-6 py-2 bg-white/20 hover:bg-white/30 text-white text-sm font-medium rounded transition-colors"
            >
              Unsubscribe
            </button>
          </div>
        </div>

        {/* Unsubscribe Confirmation Modal */}
        {showUnsubscribeModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Confirm Unsubscribe
              </h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to unsubscribe from our newsletter? You can always subscribe again later.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleUnsubscribe}
                  disabled={loading}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded transition-colors disabled:opacity-50"
                >
                  {loading ? 'Unsubscribing...' : 'Yes, Unsubscribe'}
                </button>
                <button
                  onClick={() => setShowUnsubscribeModal(false)}
                  disabled={loading}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className={`bg-gradient-to-br from-accent to-accent-hover p-6 rounded-lg shadow-lg ${className}`}>
      <h3 className="font-heading text-2xl font-bold text-white mb-2">
        📧 Subscribe to Our Newsletter
      </h3>
      <p className="text-white/90 mb-4 text-sm">
        Get the latest news and updates delivered to your inbox.
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          placeholder="Your name (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-2 rounded border-0 focus:outline-none focus:ring-2 focus:ring-white/50"
        />
        
        <input
          type="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full px-4 py-2 rounded border-0 focus:outline-none focus:ring-2 focus:ring-white/50"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 bg-white text-accent font-semibold rounded hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Subscribing...' : 'Subscribe Now'}
        </button>
      </form>

      {message.text && (
        <div className={`mt-4 p-3 rounded text-sm ${
          message.type === 'success' 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {message.text}
        </div>
      )}

      <p className="text-white/70 text-xs mt-4">
        We respect your privacy. Unsubscribe anytime.
      </p>
    </div>
  );
};

export default NewsletterWidget;