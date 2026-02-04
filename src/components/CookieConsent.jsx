import { useState, useEffect } from 'react';

/**
 * Cookie Consent Banner Component
 * 
 * What happens when you ACCEPT:
 * - Stores consent in localStorage ('ads_consent' = 'granted')
 * - Enables ad tracking and personalization
 * - Allows Google Analytics/Facebook Pixel to track
 * - Shows ads based on your interests
 * - Banner disappears permanently (until you clear browser data)
 * 
 * What happens when you REJECT:
 * - Stores rejection in localStorage ('ads_consent' = 'denied')
 * - Disables ad tracking and personalization
 * - Basic ads may still show (non-personalized)
 * - No behavioral tracking
 * - Banner disappears permanently
 */

const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem('ads_consent');
    
    if (!consent) {
      // No choice made yet, show banner
      setIsVisible(true);
    } else {
      // User has already chosen, initialize based on their choice
      if (consent === 'granted') {
        // Initialize ad providers (Google Analytics, Facebook Pixel, etc.)
        console.log('Ads consent granted - tracking enabled');
      } else {
        console.log('Ads consent denied - tracking disabled');
      }
    }
  }, []);

  const handleAccept = () => {
    console.log('User clicked ACCEPT');
    localStorage.setItem('ads_consent', 'granted');
    setIsVisible(false);
    
    // Initialize ad providers
    console.log('✅ Consent granted: Ads and tracking enabled');
    
    // Reload page to apply changes
    window.location.reload();
  };

  const handleReject = () => {
    console.log('User clicked REJECT');
    localStorage.setItem('ads_consent', 'denied');
    setIsVisible(false);
    
    console.log('❌ Consent denied: Tracking disabled, basic ads only');
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black text-white p-5 z-[9999] shadow-2xl border-t-4 border-blue-600">
      <div className="container mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Message */}
          <div className="flex-1">
            <h3 className="font-bold text-lg mb-1">🍪 Cookie Consent</h3>
            <p className="text-sm text-gray-300">
              We use cookies and ads to provide you with a better experience. 
              Accepting allows personalized ads and analytics tracking. 
              Rejecting disables tracking but you may still see basic ads.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 flex-shrink-0">
            <button
              onClick={handleReject}
              className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition-colors duration-200"
            >
              Reject
            </button>
            <button
              onClick={handleAccept}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors duration-200 shadow-lg"
            >
              Accept
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;
