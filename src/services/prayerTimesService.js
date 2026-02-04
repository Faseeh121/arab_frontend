/**
 * Prayer Times Service
 * Fetches prayer times from Aladhan API
 */

const BASE_URL = 'https://api.aladhan.com/v1';

// Prayer time methods (refer to: https://aladhan.com/prayer-times-api)
// 1 = Shia Ithna-Ansari
// 2 = University of Islamic Sciences, Karachi
// 3 = Islamic Society of North America
// 4 = Muslim World League (Default)
// 5 = Umm Al-Qura University, Makkah
const DEFAULT_METHOD = 4; // Muslim World League

/**
 * Get prayer times by GPS coordinates
 */
export const getPrayerTimesByLocation = async (latitude, longitude, method = DEFAULT_METHOD) => {
  try {
    const timestamp = Math.floor(Date.now() / 1000);
    const response = await fetch(
      `${BASE_URL}/timings/${timestamp}?latitude=${latitude}&longitude=${longitude}&method=${method}`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch prayer times');
    }
    
    const data = await response.json();
    return {
      success: true,
      data: data.data,
    };
  } catch (error) {
    console.error('Prayer times error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get prayer times by city name
 */
export const getPrayerTimesByCity = async (city, country, method = DEFAULT_METHOD) => {
  try {
    const response = await fetch(
      `${BASE_URL}/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch prayer times');
    }
    
    const data = await response.json();
    return {
      success: true,
      data: data.data,
    };
  } catch (error) {
    console.error('Prayer times error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get user's location using browser Geolocation API
 */
export const getUserLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        reject(error);
      }
    );
  });
};

/**
 * Format prayer time from 24h to 12h format
 */
export const formatPrayerTime = (time24) => {
  const [hours, minutes] = time24.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
};

/**
 * Get next prayer based on current time
 */
export const getNextPrayer = (timings) => {
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();
  
  const prayers = [
    { name: 'Fajr', time: timings.Fajr },
    { name: 'Dhuhr', time: timings.Dhuhr },
    { name: 'Asr', time: timings.Asr },
    { name: 'Maghrib', time: timings.Maghrib },
    { name: 'Isha', time: timings.Isha },
  ];
  
  for (const prayer of prayers) {
    const [hours, minutes] = prayer.time.split(':');
    const prayerTime = parseInt(hours) * 60 + parseInt(minutes);
    
    if (prayerTime > currentTime) {
      return prayer;
    }
  }
  
  // If no prayer left today, return Fajr (tomorrow)
  return { name: 'Fajr', time: timings.Fajr, tomorrow: true };
};
