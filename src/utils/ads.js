/**
 * Ads Utility
 * Handles ad provider initialization and slot rendering
 */

let adsConfig = null;
let adsInitialized = false;
let consentGranted = false;
let configTimestamp = 0;
const CONFIG_CACHE_DURATION = 120000; // 2 minutes

/**
 * Clear cached ads configuration
 */
export const clearAdsConfigCache = () => {
  adsConfig = null;
  configTimestamp = 0;
};

/**
 * Load ads configuration from backend
 */
export const loadAdsConfig = async (forceRefresh = false) => {
  const now = Date.now();
  
  // Return cached config if fresh and not forcing refresh
  if (adsConfig && !forceRefresh && (now - configTimestamp) < CONFIG_CACHE_DURATION) {
    return adsConfig;
  }

  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/ads/config`);
    const data = await response.json();
    
    if (data.success) {
      adsConfig = data.config;
      configTimestamp = now;
      return adsConfig;
    }
  } catch (error) {
    console.error('Failed to load ads config:', error);
  }

  return { enabled: false, provider: 'none', placements: [] };
};

/**
 * Initialize ad provider scripts
 */
export const initializeAdProvider = async () => {
  if (adsInitialized) return true;

  const config = await loadAdsConfig();

  if (!config.enabled) {
    console.log('Ads are disabled');
    return false;
  }

  // Wait for consent if required
  if (config.consentRequired && !consentGranted) {
    console.log('Waiting for user consent...');
    return false;
  }

  // Initialize based on provider
  switch (config.provider) {
    case 'adsense':
      await initializeAdSense(config.adsense);
      break;
    case 'gam':
      await initializeGAM(config.gam);
      break;
    case 'custom':
      console.log('Custom ads provider selected');
      break;
    default:
      console.warn('Unknown ad provider:', config.provider);
      return false;
  }

  adsInitialized = true;
  return true;
};

/**
 * Initialize Google AdSense
 */
const initializeAdSense = async (adsenseConfig) => {
  if (!adsenseConfig?.clientId) {
    console.error('AdSense client ID not configured');
    return;
  }

  // Load AdSense script
  const script = document.createElement('script');
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseConfig.clientId}`;
  script.async = true;
  script.crossOrigin = 'anonymous';
  
  document.head.appendChild(script);

  // Wait for script to load
  await new Promise((resolve) => {
    script.onload = resolve;
    script.onerror = () => {
      console.error('Failed to load AdSense script');
      resolve();
    };
  });

  console.log('AdSense initialized');
};

/**
 * Initialize Google Ad Manager (GPT)
 */
const initializeGAM = async (gamConfig) => {
  if (!gamConfig?.networkCode) {
    console.error('GAM network code not configured');
    return;
  }

  // Initialize googletag
  window.googletag = window.googletag || { cmd: [] };

  // Load GPT script
  const script = document.createElement('script');
  script.src = 'https://securepubads.g.doubleclick.net/tag/js/gpt.js';
  script.async = true;
  
  document.head.appendChild(script);

  // Wait for GPT to be ready
  await new Promise((resolve) => {
    window.googletag.cmd.push(() => {
      // Configure GPT
      if (gamConfig.enableSingleRequest) {
        window.googletag.pubads().enableSingleRequest();
      }
      
      window.googletag.pubads().disableInitialLoad(); // For lazy loading
      window.googletag.enableServices();
      
      resolve();
    });
  });

  console.log('GAM (GPT) initialized');
};

/**
 * Render ad slot based on provider
 */
export const renderAdSlot = async (placementKey, containerId, config) => {
  const adsConfig = config || await loadAdsConfig();

  if (!adsConfig.enabled) return;

  const placement = adsConfig.placements?.find(p => p.key === placementKey);
  if (!placement) {
    console.warn(`Placement not found: ${placementKey}`);
    return;
  }

  const container = document.getElementById(containerId);
  if (!container) {
    console.warn(`Container not found: ${containerId}`);
    return;
  }

  // Render based on provider
  switch (adsConfig.provider) {
    case 'adsense':
      renderAdSenseSlot(placement, container, adsConfig);
      break;
    case 'gam':
      renderGAMSlot(placement, container, adsConfig);
      break;
    case 'custom':
      renderCustomSlot(placement, container);
      break;
  }
};

/**
 * Render AdSense slot
 */
const renderAdSenseSlot = (placement, container, config) => {
  const ins = document.createElement('ins');
  ins.className = 'adsbygoogle';
  ins.style.display = 'block';
  ins.setAttribute('data-ad-client', config.adsense.clientId);
  ins.setAttribute('data-ad-slot', placement.slot || '');
  ins.setAttribute('data-ad-format', 'auto');
  ins.setAttribute('data-full-width-responsive', 'true');

  container.appendChild(ins);

  // Push ad
  try {
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  } catch (error) {
    console.error('AdSense push error:', error);
  }
};

/**
 * Render GAM slot
 */
const renderGAMSlot = (placement, container, config) => {
  if (!window.googletag) {
    console.error('GPT not initialized');
    return;
  }

  const slotId = container.id;
  const adUnitPath = placement.adUnitPath || `/${config.gam.networkCode}/${placement.key}`;
  const sizes = placement.sizes || [[300, 250]];

  window.googletag.cmd.push(() => {
    const slot = window.googletag
      .defineSlot(adUnitPath, sizes, slotId)
      .addService(window.googletag.pubads());

    // Apply targeting
    if (config.targeting) {
      Object.entries(config.targeting).forEach(([key, value]) => {
        slot.setTargeting(key, value);
      });
    }

    window.googletag.display(slotId);
    window.googletag.pubads().refresh([slot]);
  });
};

/**
 * Render custom HTML slot
 */
const renderCustomSlot = (placement, container) => {
  if (placement.html) {
    container.innerHTML = placement.html;
    
    // Execute custom JavaScript if provided
    if (placement.js) {
      try {
        const script = document.createElement('script');
        script.textContent = placement.js;
        container.appendChild(script);
      } catch (error) {
        console.error('Custom ad script error:', error);
      }
    }

    // Apply custom CSS if provided
    if (placement.css) {
      const style = document.createElement('style');
      style.textContent = placement.css;
      container.appendChild(style);
    }
  }
};

/**
 * Set consent status
 */
export const setConsentStatus = (granted) => {
  consentGranted = granted;
  
  if (granted && !adsInitialized) {
    initializeAdProvider();
  }
};

/**
 * Check if ads are blocked
 */
export const checkAdBlocker = () => {
  // Simple ad blocker detection
  const testAd = document.createElement('div');
  testAd.innerHTML = '&nbsp;';
  testAd.className = 'adsbox';
  testAd.style.position = 'absolute';
  testAd.style.left = '-9999px';
  
  document.body.appendChild(testAd);
  
  setTimeout(() => {
    const blocked = testAd.offsetHeight === 0;
    document.body.removeChild(testAd);
    
    if (blocked) {
      console.warn('Ad blocker detected');
    }
    
    return blocked;
  }, 100);
};

/**
 * Lazy load ads using IntersectionObserver
 */
export const createLazyAdObserver = (threshold = 200) => {
  if (!('IntersectionObserver' in window)) {
    // Fallback: load all ads immediately
    return null;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const placementKey = entry.target.dataset.placement;
          const containerId = entry.target.id;
          
          renderAdSlot(placementKey, containerId);
          observer.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: `${threshold}px`,
    }
  );

  return observer;
};

/**
 * Get ads configuration
 */
export const getAdsConfig = () => adsConfig;

/**
 * Check if ads are initialized
 */
export const isAdsInitialized = () => adsInitialized;