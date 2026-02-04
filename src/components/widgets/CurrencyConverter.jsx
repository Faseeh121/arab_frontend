import { useState, useEffect } from 'react';
import { 
  getCurrencyRates, 
  convertCurrency,
  formatCurrency,
  POPULAR_CURRENCIES 
} from '../../services/currencyService';

// Simple SVG Icons
const ArrowsRightLeftIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

const ChevronUpIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
  </svg>
);

const CurrencyConverter = () => {
  const [rates, setRates] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [cached, setCached] = useState(false);
  
  // Converter state
  const [amount, setAmount] = useState(1);
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('AED');
  const [convertedAmount, setConvertedAmount] = useState(null);

  useEffect(() => {
    fetchRates();
  }, []);

  useEffect(() => {
    if (rates && amount) {
      const result = convertCurrency(amount, fromCurrency, toCurrency, rates);
      setConvertedAmount(result);
    }
  }, [amount, fromCurrency, toCurrency, rates]);

  const fetchRates = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getCurrencyRates('USD');
      
      if (result.success) {
        setRates(result.data);
        setCached(result.cached);
      } else {
        setError('Failed to load rates');
      }
    } catch (err) {
      console.error('Currency error:', err);
      setError('Unable to fetch rates');
    } finally {
      setLoading(false);
    }
  };

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg shadow-md p-4 text-white">
        <div className="flex items-center justify-center space-x-2">
          <ArrowsRightLeftIcon />
          <span>Loading rates...</span>
        </div>
      </div>
    );
  }

  if (error || !rates) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
        {error || 'Unable to load currency rates'}
      </div>
    );
  }

  // Get top Gulf currencies for quick view
  const quickViewCurrencies = ['AED', 'SAR', 'EUR', 'GBP'];
  const quickRates = quickViewCurrencies.map(code => ({
    code,
    name: POPULAR_CURRENCIES.find(c => c.code === code)?.name,
    flag: POPULAR_CURRENCIES.find(c => c.code === code)?.flag,
    rate: rates.rates[code],
  }));

  return (
    <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg shadow-lg overflow-hidden">
      {/* Header - Always Visible */}
      <div 
        className="p-4 cursor-pointer hover:bg-blue-800 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <ArrowsRightLeftIcon />
            <h3 className="font-bold text-white text-lg">Currency Rates</h3>
          </div>
          {expanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
        </div>
        
        {/* Last Updated */}
        <div className="text-blue-100 text-xs mb-3">
          {cached && '⚡ Cached • '}
          Base: {rates.base} • Updated: {new Date(rates.date || Date.now()).toLocaleDateString()}
        </div>

        {/* Quick View - When Collapsed */}
        {!expanded && (
          <div className="space-y-2">
            {quickRates.map((item) => (
              <div key={item.code} className="flex items-center justify-between bg-white bg-opacity-20 rounded p-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xl">{item.flag}</span>
                  <span className="text-white font-semibold text-sm">{item.code}</span>
                </div>
                <span className="text-white font-bold">{item.rate?.toFixed(3)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Expanded - Converter */}
      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          {/* Converter */}
          <div className="bg-white bg-opacity-10 rounded-lg p-4 space-y-3">
            <h4 className="text-white font-semibold mb-2">Convert Currency</h4>
            
            {/* From Currency */}
            <div>
              <label className="text-blue-100 text-xs mb-1 block">Amount</label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                  className="flex-1 px-3 py-2 rounded bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  placeholder="Enter amount"
                  min="0"
                  step="0.01"
                />
                <select
                  value={fromCurrency}
                  onChange={(e) => setFromCurrency(e.target.value)}
                  className="px-3 py-2 rounded bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  {POPULAR_CURRENCIES.map(curr => (
                    <option key={curr.code} value={curr.code}>
                      {curr.flag} {curr.code}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Swap Button */}
            <div className="flex justify-center">
              <button
                onClick={swapCurrencies}
                className="p-2 bg-white bg-opacity-20 rounded-full hover:bg-opacity-30 transition-colors"
              >
                <ArrowsRightLeftIcon />
              </button>
            </div>

            {/* To Currency */}
            <div>
              <label className="text-blue-100 text-xs mb-1 block">Converted Amount</label>
              <div className="flex space-x-2">
                <div className="flex-1 px-3 py-2 rounded bg-white text-gray-900 font-bold text-lg">
                  {convertedAmount ? convertedAmount.toFixed(2) : '0.00'}
                </div>
                <select
                  value={toCurrency}
                  onChange={(e) => setToCurrency(e.target.value)}
                  className="px-3 py-2 rounded bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  {POPULAR_CURRENCIES.map(curr => (
                    <option key={curr.code} value={curr.code}>
                      {curr.flag} {curr.code}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Result Display */}
            {convertedAmount && (
              <div className="text-center pt-2 border-t border-blue-400 border-opacity-30">
                <p className="text-white text-sm">
                  <span className="font-bold">{amount} {fromCurrency}</span> = 
                  <span className="font-bold"> {convertedAmount.toFixed(2)} {toCurrency}</span>
                </p>
                <p className="text-blue-200 text-xs mt-1">
                  1 {fromCurrency} = {(convertedAmount / amount).toFixed(4)} {toCurrency}
                </p>
              </div>
            )}
          </div>

          {/* All Rates Table */}
          <div className="bg-white bg-opacity-10 rounded-lg p-3 max-h-64 overflow-y-auto">
            <h4 className="text-white font-semibold mb-2 sticky top-0 bg-blue-700 py-1">
              All Rates (Base: {rates.base})
            </h4>
            <div className="space-y-1">
              {POPULAR_CURRENCIES.map((currency) => {
                const rate = rates.rates[currency.code];
                if (!rate) return null;
                return (
                  <div key={currency.code} className="flex items-center justify-between text-sm py-1 px-2 hover:bg-white hover:bg-opacity-10 rounded">
                    <span className="text-blue-100">
                      {currency.flag} {currency.code}
                    </span>
                    <span className="text-white font-semibold">{rate.toFixed(4)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CurrencyConverter;
