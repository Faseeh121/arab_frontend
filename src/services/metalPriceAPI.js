import axios from 'axios';

const API_KEY = import.meta.env.VITE_METAL_PRICE_API_KEY || 'dc71ae1225f9211f800a701eb6749899';
const BASE_URL = 'https://api.metalpriceapi.com/v1';

// Create axios instance with API key in headers
const metalPriceClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'X-API-KEY': API_KEY,
    'Content-Type': 'application/json'
  }
});

export const metalPriceAPI = {
  /**
   * Get all supported currencies and metals
   */
  getSymbols: async () => {
    const response = await metalPriceClient.get('/symbols');
    return response.data;
  },

  /**
   * Get latest exchange rates for metals
   * @param {Object} params - { base, currencies }
   * base: Base currency (default: USD)
   * currencies: Comma-separated list of currency codes
   */
  getLatestRates: async (params = {}) => {
    const response = await metalPriceClient.get('/latest', { params });
    return response.data;
  },

  /**
   * Get historical rates for a specific date
   * @param {string} date - Date in YYYY-MM-DD format
   * @param {Object} params - { base, currencies }
   */
  getHistoricalRates: async (date, params = {}) => {
    const response = await metalPriceClient.get(`/${date}`, { params });
    return response.data;
  },

  /**
   * Convert one currency to another
   * @param {Object} params - { from, to, amount, date }
   */
  convert: async (params) => {
    const response = await metalPriceClient.get('/convert', { params });
    return response.data;
  },

  /**
   * Get rates for a specific timeframe
   * @param {Object} params - { start_date, end_date, base, currencies }
   */
  getTimeframeRates: async (params) => {
    const response = await metalPriceClient.get('/timeframe', { params });
    return response.data;
  },

  /**
   * Get change parameters (margin, percentage)
   * @param {Object} params - { base, start_date, end_date, currencies }
   */
  getChange: async (params) => {
    const response = await metalPriceClient.get('/change', { params });
    return response.data;
  },

  /**
   * Get gold prices by carat
   * @param {Object} params - { base, currencies }
   */
  getCaratPrices: async (params = {}) => {
    const response = await metalPriceClient.get('/carat', { params });
    return response.data;
  },

  /**
   * Get gold price in specific currency
   * @param {string} currency - Currency code (e.g., 'SAR', 'PKR', 'AED')
   */
  getGoldPriceInCurrency: async (currency = 'USD') => {
    const response = await metalPriceClient.get('/latest', {
      params: {
        base: currency,
        currencies: 'XAU'
      }
    });
    return response.data;
  },

  /**
   * Get multiple metal prices in a currency
   * @param {string} currency - Currency code
   * @param {string[]} metals - Array of metal codes ['XAU', 'XAG', 'XPT', 'XPD']
   */
  getMetalPrices: async (currency = 'USD', metals = ['XAU', 'XAG', 'XPT', 'XPD']) => {
    const response = await metalPriceClient.get('/latest', {
      params: {
        base: currency,
        currencies: metals.join(',')
      }
    });
    return response.data;
  }
};

// Currency/Country mapping for gold prices
export const goldCountries = [
  { code: 'SAR', name: 'Saudi Arabia', currency: 'Saudi Riyal', flag: '🇸🇦' },
  { code: 'AED', name: 'UAE', currency: 'UAE Dirham', flag: '🇦🇪' },
  { code: 'PKR', name: 'Pakistan', currency: 'Pakistani Rupee', flag: '🇵🇰' },
  { code: 'INR', name: 'India', currency: 'Indian Rupee', flag: '🇮🇳' },
  { code: 'USD', name: 'United States', currency: 'US Dollar', flag: '🇺🇸' },
  { code: 'EUR', name: 'Europe', currency: 'Euro', flag: '🇪🇺' },
  { code: 'GBP', name: 'United Kingdom', currency: 'Pound Sterling', flag: '🇬🇧' },
  { code: 'QAR', name: 'Qatar', currency: 'Qatari Riyal', flag: '🇶🇦' },
  { code: 'KWD', name: 'Kuwait', currency: 'Kuwaiti Dinar', flag: '🇰🇼' },
  { code: 'BHD', name: 'Bahrain', currency: 'Bahraini Dinar', flag: '🇧🇭' },
  { code: 'OMR', name: 'Oman', currency: 'Omani Rial', flag: '🇴🇲' },
  { code: 'EGP', name: 'Egypt', currency: 'Egyptian Pound', flag: '🇪🇬' },
  { code: 'JOD', name: 'Jordan', currency: 'Jordanian Dinar', flag: '🇯🇴' },
  { code: 'TRY', name: 'Turkey', currency: 'Turkish Lira', flag: '🇹🇷' },
];

export const metalTypes = [
  { code: 'XAU', name: 'Gold', unit: 'Troy Ounce', icon: '🥇' },
  { code: 'XAG', name: 'Silver', unit: 'Troy Ounce', icon: '🥈' },
  { code: 'XPT', name: 'Platinum', unit: 'Troy Ounce', icon: '⚪' },
  { code: 'XPD', name: 'Palladium', unit: 'Troy Ounce', icon: '⚪' },
];

export default metalPriceAPI;
