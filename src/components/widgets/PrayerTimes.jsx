import { useState, useEffect } from 'react';
import { 
  getPrayerTimesByLocation, 
  getPrayerTimesByCity,
  getUserLocation,
  formatPrayerTime,
  getNextPrayer 
} from '../../services/prayerTimesService';

// Simple Icon Components
const ClockIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const MapPinIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const ChevronUpIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

const PrayerTimes = () => {
  const [prayerData, setPrayerData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [location, setLocation] = useState(null);
  const [nextPrayer, setNextPrayer] = useState(null);

  // Default cities for Gulf region
  const DEFAULT_CITIES = [
    { city: 'Dubai', country: 'United Arab Emirates' },
    { city: 'Riyadh', country: 'Saudi Arabia' },
    { city: 'Doha', country: 'Qatar' },
  ];

  useEffect(() => {
    fetchPrayerTimes();
    // Update next prayer every minute
    const interval = setInterval(() => {
      if (prayerData?.timings) {
        setNextPrayer(getNextPrayer(prayerData.timings));
      }
    }, 60000);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (prayerData?.timings) {
      setNextPrayer(getNextPrayer(prayerData.timings));
    }
  }, [prayerData]);

  const fetchPrayerTimes = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to get user's location first
      try {
        const coords = await getUserLocation();
        const result = await getPrayerTimesByLocation(coords.latitude, coords.longitude);
        
        if (result.success) {
          setPrayerData(result.data);
          setLocation({ 
            type: 'gps', 
            city: result.data.meta.timezone 
          });
          return;
        }
      } catch (locationError) {
        console.log('Location not available, using default city');
      }
      
      // Fallback to default city (Dubai)
      const defaultCity = DEFAULT_CITIES[0];
      const result = await getPrayerTimesByCity(defaultCity.city, defaultCity.country);
      
      if (result.success) {
        setPrayerData(result.data);
        setLocation({ 
          type: 'city', 
          city: defaultCity.city,
          country: defaultCity.country 
        });
      } else {
        setError('Failed to load prayer times');
      }
    } catch (err) {
      console.error('Prayer times error:', err);
      setError('Unable to fetch prayer times');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-lg shadow-md p-4 text-white">
        <div className="flex items-center justify-center space-x-2">
          <ClockIcon />
          <span>Loading prayer times...</span>
        </div>
      </div>
    );
  }

  if (error || !prayerData) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
        {error || 'Unable to load prayer times'}
      </div>
    );
  }

  const { timings, date } = prayerData;
  const prayers = [
    { name: 'Fajr', time: timings.Fajr, icon: '🌅' },
    { name: 'Dhuhr', time: timings.Dhuhr, icon: '☀️' },
    { name: 'Asr', time: timings.Asr, icon: '🌤️' },
    { name: 'Maghrib', time: timings.Maghrib, icon: '🌆' },
    { name: 'Isha', time: timings.Isha, icon: '🌙' },
  ];

  return (
    <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-lg shadow-lg overflow-hidden">
      {/* Header - Always Visible */}
      <div 
        className="p-4 cursor-pointer hover:bg-green-800 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <ClockIcon />
            <h3 className="font-bold text-white text-lg">Prayer Times</h3>
          </div>
          {expanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
        </div>
        
        {/* Location */}
        <div className="flex items-center space-x-1 text-green-100 text-sm mb-3">
          <MapPinIcon />
          <span>
            {location?.type === 'gps' 
              ? 'Your Location' 
              : `${location?.city}, ${location?.country}`}
          </span>
        </div>

        {/* Next Prayer - Always Visible */}
        {nextPrayer && !expanded && (
          <div className="bg-white bg-opacity-20 rounded-lg p-3 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-xs mb-1">Next Prayer</p>
                <p className="text-white font-bold text-lg">{nextPrayer.name}</p>
              </div>
              <div className="text-right">
                <p className="text-white font-bold text-2xl">
                  {formatPrayerTime(nextPrayer.time)}
                </p>
                {nextPrayer.tomorrow && (
                  <p className="text-green-100 text-xs">Tomorrow</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Expanded Prayer Times List */}
      {expanded && (
        <div className="px-4 pb-4 space-y-2">
          {prayers.map((prayer, index) => {
            const isNext = nextPrayer?.name === prayer.name;
            return (
              <div
                key={prayer.name}
                className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                  isNext 
                    ? 'bg-white bg-opacity-30 border-2 border-white' 
                    : 'bg-white bg-opacity-10 hover:bg-opacity-20'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{prayer.icon}</span>
                  <div>
                    <p className={`font-semibold ${isNext ? 'text-white text-lg' : 'text-green-100'}`}>
                      {prayer.name}
                    </p>
                    {isNext && <p className="text-xs text-green-200">Next Prayer</p>}
                  </div>
                </div>
                <p className={`font-bold ${isNext ? 'text-white text-xl' : 'text-white text-lg'}`}>
                  {formatPrayerTime(prayer.time)}
                </p>
              </div>
            );
          })}
          
          {/* Date */}
          <div className="text-center pt-3 border-t border-green-500 border-opacity-30">
            <p className="text-green-100 text-sm">
              {date.hijri.day} {date.hijri.month.en} {date.hijri.year} AH
            </p>
            <p className="text-green-200 text-xs">
              {date.readable}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrayerTimes;
