// client/frontend/src/utils/consent.js

import { setConsentStatus, initializeAdProvider } from './ads';

export const initializeConsent = () => {
  // Check if user has previously consented
  const consent = localStorage.getItem('ads_consent');
  
  if (consent === 'granted') {
    setConsentStatus(true);
    initializeAdProvider();
    return;
  }
  
  if (consent === 'denied') {
    setConsentStatus(false);
    return;
  }
  
  // Show consent banner
  showConsentBanner();
};

const showConsentBanner = () => {
  // Create banner container
  const banner = document.createElement('div');
  banner.id = 'cookie-consent-banner';
  banner.style.cssText = 'position: fixed; bottom: 0; left: 0; right: 0; background: #000; color: #fff; padding: 20px; z-index: 9999; box-shadow: 0 -2px 10px rgba(0,0,0,0.3);';
  
  banner.innerHTML = `
    <div style="max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px;">
      <p style="margin: 0; flex: 1; min-width: 250px;">We use cookies and ads to provide you with a better experience.</p>
      <div style="display: flex; gap: 10px;">
        <button id="accept-ads-btn" style="background: #4CAF50; color: white; border: none; padding: 10px 20px; cursor: pointer; border-radius: 4px; font-weight: 600; transition: background 0.3s;">
          Accept
        </button>
        <button id="reject-ads-btn" style="background: #f44336; color: white; border: none; padding: 10px 20px; cursor: pointer; border-radius: 4px; font-weight: 600; transition: background 0.3s;">
          Reject
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(banner);
  
  // Get button references after DOM insertion
  const acceptBtn = document.getElementById('accept-ads-btn');
  const rejectBtn = document.getElementById('reject-ads-btn');
  
  // Handle acceptance
  acceptBtn.addEventListener('click', () => {
    console.log('Accept clicked');
    localStorage.setItem('ads_consent', 'granted');
    setConsentStatus(true);
    initializeAdProvider();
    banner.remove();
  });
  
  // Handle rejection
  rejectBtn.addEventListener('click', () => {
    console.log('Reject clicked');
    localStorage.setItem('ads_consent', 'denied');
    setConsentStatus(false);
    banner.remove();
  });
  
  // Hover effects
  acceptBtn.addEventListener('mouseenter', () => {
    acceptBtn.style.background = '#45a049';
  });
  acceptBtn.addEventListener('mouseleave', () => {
    acceptBtn.style.background = '#4CAF50';
  });
  
  rejectBtn.addEventListener('mouseenter', () => {
    rejectBtn.style.background = '#da190b';
  });
  rejectBtn.addEventListener('mouseleave', () => {
    rejectBtn.style.background = '#f44336';
  });
};