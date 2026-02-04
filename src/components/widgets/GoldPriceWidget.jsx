import { useState, useEffect } from 'react';
import { metalPriceAPI, goldCountries, metalTypes } from '../../services/metalPriceAPI';

// Cache duration: 10 minutes (600000 ms)
const CACHE_DURATION = 10 * 60 * 1000;
const CACHE_KEY_PREFIX = 'metal_price_cache_';

const GoldPriceWidget = () => {
  const [selectedCountry, setSelectedCountry] = useState('SAR'); // Default to Saudi Arabia
  const [selectedMetal, setSelectedMetal] = useState('XAU'); // Default to Gold
  const [priceData, setPriceData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isFromCache, setIsFromCache] = useState(false);

  useEffect(() => {
    fetchPrice();
  }, [selectedCountry, selectedMetal]);

  // Get cached data
  const getCachedData = (cacheKey) => {
    try {
      const cached = localStorage.getItem(cacheKey);
      if (!cached) return null;

      const { data, timestamp } = JSON.parse(cached);
      const now = Date.now();

      // Check if cache is still valid (within 10 minutes)
      if (now - timestamp < CACHE_DURATION) {
        console.log('✅ Using cached data (age:', Math.round((now - timestamp) / 1000), 'seconds)');
        return data;
      } else {
        console.log('❌ Cache expired, fetching fresh data');
        localStorage.removeItem(cacheKey);
        return null;
      }
    } catch (err) {
      console.error('Error reading cache:', err);
      return null;
    }
  };

  // Save data to cache
  const setCachedData = (cacheKey, data) => {
    try {
      const cacheObject = {
        data,
        timestamp: Date.now()
      };
      localStorage.setItem(cacheKey, JSON.stringify(cacheObject));
      console.log('💾 Data cached successfully');
    } catch (err) {
      console.error('Error saving to cache:', err);
    }
  };

  const fetchPrice = async (forceRefresh = false) => {
    try {
      setLoading(true);
      setError(null);

      const cacheKey = `${CACHE_KEY_PREFIX}${selectedMetal}_${selectedCountry}`;

      // Check cache first (unless force refresh)
      if (!forceRefresh) {
        const cachedData = getCachedData(cacheKey);
        if (cachedData) {
          setPriceData(cachedData.rates);
          setLastUpdated(new Date(cachedData.timestamp * 1000));
          setIsFromCache(true);
          setLoading(false);
          return;
        }
      }

      // Fetch fresh data from API
      console.log('🌐 Fetching fresh data from API...');
      const response = await metalPriceAPI.getLatestRates({
        base: selectedMetal,
        currencies: selectedCountry
      });

      console.log('Metal Price API Response:', response);

      if (response.success) {
        setPriceData(response.rates);
        setLastUpdated(new Date(response.timestamp * 1000));
        setIsFromCache(false);
        
        // Cache the response
        setCachedData(cacheKey, response);
      } else {
        setError('Failed to fetch prices');
      }
    } catch (err) {
      console.error('Error fetching metal prices:', err);
      setError('Unable to fetch current prices. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    if (!price) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price);
  };

  const getCountryInfo = () => goldCountries.find(c => c.code === selectedCountry);
  const getMetalInfo = () => metalTypes.find(m => m.code === selectedMetal);

  const countryInfo = getCountryInfo();
  const metalInfo = getMetalInfo();

  return (
    <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-lg shadow-lg p-6 border-2 border-yellow-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b-2 border-yellow-300">
        <div>
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <span className="text-2xl">💰</span>
            Live Metal Prices
          </h3>
          {isFromCache && (
            <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
              <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
              Cached (saves API requests)
            </p>
          )}
        </div>
        <button
          onClick={() => fetchPrice(true)}
          disabled={loading}
          className="p-2 hover:bg-yellow-100 rounded-full transition-colors disabled:opacity-50"
          title="Force refresh (uses 1 API request)"
        >
          <svg
            className={`w-5 h-5 text-yellow-600 ${loading ? 'animate-spin' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </button>
      </div>

      {/* Metal Selection */}
      <div className="mb-4">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Select Metal
        </label>
        <div className="grid grid-cols-2 gap-2">
          {metalTypes.map((metal) => (
            <button
              key={metal.code}
              onClick={() => setSelectedMetal(metal.code)}
              className={`p-3 rounded-lg font-medium transition-all ${
                selectedMetal === metal.code
                  ? 'bg-yellow-500 text-white shadow-md scale-105'
                  : 'bg-white text-gray-700 hover:bg-yellow-100'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">{metal.icon}</span>
                <span className="text-sm">{metal.name}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Country Selection */}
      <div className="mb-4">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Select Country / Currency
        </label>
        <select
          value={selectedCountry}
          onChange={(e) => setSelectedCountry(e.target.value)}
          className="w-full p-3 border-2 border-yellow-300 rounded-lg focus:outline-none focus:border-yellow-500 bg-white"
        >
          {goldCountries.map((country) => (
            <option key={country.code} value={country.code}>
              {country.flag} {country.name} - {country.currency}
            </option>
          ))}
        </select>
      </div>

      {/* Price Display */}
      <div className="bg-white rounded-lg p-4 shadow-inner border-2 border-yellow-200">
        {loading ? (
          <div className="text-center py-4">
            <div className="inline-block w-8 h-8 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-600 mt-2 text-sm">Loading prices...</p>
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <p className="text-red-600 text-sm">{error}</p>
            <button
              onClick={fetchPrice}
              className="mt-2 text-sm text-yellow-600 hover:text-yellow-700 font-medium"
            >
              Try Again
            </button>
          </div>
        ) : priceData && priceData[selectedCountry] ? (
          <div>
            <div className="text-center mb-3">
              <p className="text-gray-600 text-sm mb-1">
                {metalInfo?.name} Price in {countryInfo?.currency}
              </p>
              <div className="text-4xl font-bold text-yellow-600">
                {formatPrice(priceData[selectedCountry])}
              </div>
              <p className="text-gray-500 text-xs mt-1">
                per {metalInfo?.unit}
              </p>
            </div>

            {/* Additional Info */}
            <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-gray-200">
              <div className="text-center">
                <p className="text-xs text-gray-500">Currency</p>
                <p className="font-semibold text-sm">{selectedCountry}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-500">Metal</p>
                <p className="font-semibold text-sm">{selectedMetal}</p>
              </div>
            </div>

            {/* Last Updated */}
            {lastUpdated && (
              <div className="mt-3 pt-3 border-t border-gray-200 text-center">
                <p className="text-xs text-gray-500">
                  Last updated: {lastUpdated.toLocaleTimeString()}
                </p>
                {isFromCache && (
                  <p className="text-xs text-green-600 mt-1">
                    ⚡ Data cached for 10 minutes
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-gray-600 text-sm">No data available</p>
          </div>
        )}
      </div>

      {/* Info Footer */}
      <div className="mt-4 text-center">
        <p className="text-xs text-gray-500">
          Prices cached for 10 min to save API requests
          {!isFromCache && <span className="text-yellow-600"> • Fresh data loaded</span>}
        </p>
      </div>
    </div>
  );
};

export default GoldPriceWidget;
