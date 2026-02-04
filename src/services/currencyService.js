/**
 * Currency Service with Smart Caching
 * Minimizes API calls by caching rates in localStorage
 */

const API_KEY = 'c647c4a0857c7ec85d3fcb3c10609f19';
const BASE_URL = 'https://api.forexrateapi.com/v1';
const CACHE_KEY = 'currency_rates_cache';
const CACHE_DURATION = 6 * 60 * 60 * 1000; // 6 hours in milliseconds

/**
 * Get cached rates from localStorage
 */
const getCachedRates = () => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    
    const { rates, timestamp } = JSON.parse(cached);
    const now = Date.now();
    
    // Check if cache is still valid
    if (now - timestamp < CACHE_DURATION) {
      return rates;
    }
    
    // Cache expired, remove it
    localStorage.removeItem(CACHE_KEY);
    return null;
  } catch (error) {
    console.error('Error reading cache:', error);
    return null;
  }
};

/**
 * Save rates to localStorage
 */
const setCachedRates = (rates) => {
  try {
    const cacheData = {
      rates,
      timestamp: Date.now(),
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
  } catch (error) {
    console.error('Error saving cache:', error);
  }
};

/**
 * Fetch latest currency rates (with caching)
 */
export const getCurrencyRates = async (baseCurrency = 'USD') => {
  try {
    // Try to get from cache first
    const cachedRates = getCachedRates();
    if (cachedRates && cachedRates.base === baseCurrency) {
      return {
        success: true,
        data: cachedRates,
        cached: true,
      };
    }
    
    // Fetch from API if cache miss
    const response = await fetch(
      `${BASE_URL}/latest?api_key=${API_KEY}&base=${baseCurrency}`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch currency rates');
    }
    
    const data = await response.json();
    
    if (data.success) {
      // Save to cache
      setCachedRates(data);
      
      return {
        success: true,
        data: data,
        cached: false,
      };
    } else {
      throw new Error(data.error || 'API returned error');
    }
  } catch (error) {
    console.error('Currency rates error:', error);
    
    // Try to return cached data even if expired (better than nothing)
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const { rates } = JSON.parse(cached);
      return {
        success: true,
        data: rates,
        cached: true,
        stale: true,
      };
    }
    
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Convert amount from one currency to another
 */
export const convertCurrency = (amount, fromCurrency, toCurrency, rates) => {
  if (!rates || !rates.rates) return null;
  
  // If base currency is the source, direct conversion
  if (rates.base === fromCurrency) {
    return amount * rates.rates[toCurrency];
  }
  
  // If base currency is the target, inverse conversion
  if (rates.base === toCurrency) {
    return amount / rates.rates[fromCurrency];
  }
  
  // Convert through base currency
  const amountInBase = amount / rates.rates[fromCurrency];
  return amountInBase * rates.rates[toCurrency];
};

/**
 * Format currency amount
 */
export const formatCurrency = (amount, currency) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(amount);
};

/**
 * Get popular Gulf currencies
 */
export const POPULAR_CURRENCIES = [
  { code: 'USD', name: 'US Dollar', flag: '🇺🇸' },
  { code: 'EUR', name: 'Euro', flag: '🇪🇺' },
  { code: 'GBP', name: 'British Pound', flag: '🇬🇧' },
  { code: 'AED', name: 'UAE Dirham', flag: '🇦🇪' },
  { code: 'SAR', name: 'Saudi Riyal', flag: '🇸🇦' },
  { code: 'KWD', name: 'Kuwaiti Dinar', flag: '🇰🇼' },
  { code: 'QAR', name: 'Qatari Riyal', flag: '🇶🇦' },
  { code: 'OMR', name: 'Omani Rial', flag: '🇴🇲' },
  { code: 'BHD', name: 'Bahraini Dinar', flag: '🇧🇭' },
  { code: 'INR', name: 'Indian Rupee', flag: '🇮🇳' },
];

/**
 * Clear cache (useful for debugging)
 */
export const clearCache = () => {
  localStorage.removeItem(CACHE_KEY);
};
