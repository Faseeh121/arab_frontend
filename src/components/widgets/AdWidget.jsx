import { useEffect, useRef, useState } from 'react';
import { frontendAPI } from '../../services/api';
import { getImageUrl } from '../../utils/helpers';

/**
 * AdWidget Component
 * 
 * Displays ads based on zone/position
 * Supports: Image ads, HTML/Script ads, Google AdSense
 * 
 * Props:
 * - zone: 'header' | 'sidebar' | 'footer' | 'in-content' | 'top-banner' | 'bottom-banner'
 * - size: 'small' (300x250) | 'medium' (728x90) | 'large' (160x600) | 'custom'
 * - className: Additional CSS classes
 */

const AdWidget = ({ zone, size = 'medium', className = '' }) => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inView, setInView] = useState(false);
  const [providerReady, setProviderReady] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const response = await frontendAPI.getAdsConfig();
        setConfig(response.data.config || null);
      } catch (error) {
        setConfig(null);
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const threshold = Math.min(Math.max(config?.lazyload_threshold || 0.25, 0), 1);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
          }
        });
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [config]);

  useEffect(() => {
    if (!inView || !config || !config.enabled) return;
    const initProvider = () => {
      if (config.provider === 'adsense' && config.adsense?.client_id) {
        const clientId = config.adsense.client_id;
        const existing = document.querySelector(
          `script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"][src*="client=${clientId}"]`
        );
        if (!existing) {
          const script = document.createElement('script');
          script.async = true;
          script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`;
          script.setAttribute('crossorigin', 'anonymous');
          script.onload = () => setProviderReady(true);
          document.head.appendChild(script);
        } else {
          setProviderReady(true);
        }
        return;
      }

      setProviderReady(true);
    };
    initProvider();
  }, [inView, config]);

  const handleAdClick = async () => {};

  // Size classes for different ad sizes
  const sizeClasses = {
    small: 'w-[300px] h-[250px]',      // Sidebar, mobile
    medium: 'w-full max-w-[728px] h-[90px]',  // Header, top banner
    large: 'w-[160px] h-[600px]',      // Skyscraper
    custom: 'w-full',                   // Custom size from ad data
  };

  if (loading) {
    return (
      <div className={`${sizeClasses[size]} bg-gray-100 animate-pulse rounded ${className}`}>
        <div className="flex items-center justify-center h-full text-gray-400 text-sm">
          Loading ad...
        </div>
      </div>
    );
  }

  if (!config || !config.enabled) {
    return null;
  }

  // Check if this specific placement is enabled
  const placement = config.placements?.find(p => p.key === zone || p.key.replace('_', '-') === zone);
  if (!placement || !placement.enabled) {
    return null;
  }

  const renderAd = () => {
    if (config.provider === 'custom') {
      const unit = config.custom?.units?.[zone];
      if (unit?.html) {
        return <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: unit.html }} />;
      }
    }

    if (config.provider === 'adsense' && providerReady) {
      return <div className="w-full h-full" />;
    }

    return null;
  };

  return (
    <div ref={containerRef} className={`${sizeClasses[size]} overflow-hidden ${className}`}>
      {renderAd()}
    </div>
  );
};

export default AdWidget;

/**
 * USAGE EXAMPLES:
 * 
 * 1. Sidebar Ad (300x250):
 *    <AdWidget zone="sidebar" size="small" />
 * 
 * 2. Header Banner (728x90):
 *    <AdWidget zone="header" size="medium" />
 * 
 * 3. In-Content Ad:
 *    <AdWidget zone="in-content" size="medium" />
 * 
 * 4. Skyscraper (160x600):
 *    <AdWidget zone="sidebar" size="large" />
 */
