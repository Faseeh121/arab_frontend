import { useState, useEffect } from 'react';
import axios from 'axios';

export const useSEOSettings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      // Fetch from your settings API
      const response = await axios.get(`${API_URL}/settings`);
      const data = response.data.data || response.data;
      
      const seoSettings = {
        googleAnalyticsId: data['seo.google_analytics_id'] || data.seo_google_analytics_id,
        facebookPixelId: data['seo.facebook_pixel_id'] || data.seo_facebook_pixel_id,
        googleVerification: data['seo.google_verification'] || data.seo_google_verification,
        bingVerification: data['seo.bing_verification'] || data.seo_bing_verification,
      };
      setSettings(seoSettings);
    } catch (error) {
      console.error('Failed to fetch SEO settings:', error);
    } finally {
      setLoading(false);
    }
  };

  return { settings, loading };
};