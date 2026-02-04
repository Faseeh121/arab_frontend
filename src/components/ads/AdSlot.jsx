import { useEffect, useRef, useState } from 'react';
import { 
  loadAdsConfig, 
  initializeAdProvider, 
  renderAdSlot,
  createLazyAdObserver 
} from '../../utils/ads';

/**
 * AdSlot Component
 * Renders ad placement based on configuration
 * 
 * @param {string} placement - Placement key (e.g., 'header_top', 'sidebar_top')
 * @param {string} className - Additional CSS classes
 * @param {boolean} lazyLoad - Enable lazy loading (default: true)
 */
const AdSlot = ({ placement, className = '', lazyLoad = true }) => {
  const containerRef = useRef(null);
  const [config, setConfig] = useState(null);
  const [isVisible, setIsVisible] = useState(!lazyLoad);
  const observerRef = useRef(null);

  useEffect(() => {
    // Load ads configuration
    loadAdsConfig().then(cfg => {
      setConfig(cfg);
      
      if (cfg.enabled) {
        initializeAdProvider();
      }
    });
  }, []);

  useEffect(() => {
    if (!config || !config.enabled || !containerRef.current) return;

    const placementConfig = config.placements?.find(p => p.key === placement);
    if (!placementConfig) return;

    // Setup lazy loading
    if (lazyLoad && config.lazyload?.enabled) {
      const threshold = config.lazyload.threshold || 200;
      observerRef.current = createLazyAdObserver(threshold);
      
      if (observerRef.current) {
        observerRef.current.observe(containerRef.current);
      } else {
        // Fallback if IntersectionObserver not supported
        setIsVisible(true);
      }
    } else {
      setIsVisible(true);
    }

    return () => {
      if (observerRef.current && containerRef.current) {
        observerRef.current.unobserve(containerRef.current);
      }
    };
  }, [config, placement, lazyLoad]);

  useEffect(() => {
    if (isVisible && config && containerRef.current) {
      const containerId = `ad-${placement}-${Date.now()}`;
      containerRef.current.id = containerId;
      containerRef.current.dataset.placement = placement;
      
      renderAdSlot(placement, containerId, config);
    }
  }, [isVisible, config, placement]);

  // Don't render if ads disabled
  if (!config || !config.enabled) {
    return null;
  }

  const placementConfig = config.placements?.find(p => p.key === placement);
  if (!placementConfig || !placementConfig.enabled) {
    return null;
  }

  // Calculate container size from placement sizes
  const primarySize = placementConfig.sizes?.[0] || [300, 250];
  const minWidth = primarySize[0];
  const minHeight = primarySize[1];

  return (
    <div 
      ref={containerRef}
      className={`ad-slot ${className}`}
      style={{
        minWidth: `${minWidth}px`,
        minHeight: `${minHeight}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f3f4f6',
        border: '1px solid #e5e7eb',
        position: 'relative',
      }}
      data-placement={placement}
    >
      {!isVisible && (
        <div className="text-gray-400 text-sm">
          Advertisement
        </div>
      )}
    </div>
  );
};

export default AdSlot;

/**
 * USAGE EXAMPLES:
 * 
 * 1. Header Banner:
 *    <AdSlot placement="header_top" className="my-4" />
 * 
 * 2. Sidebar Ad (with lazy loading):
 *    <AdSlot placement="sidebar_top" lazyLoad={true} />
 * 
 * 3. In-Article Ad (disable lazy loading):
 *    <AdSlot placement="in_article_1" lazyLoad={false} />
 * 
 * 4. Footer Ad:
 *    <AdSlot placement="footer" className="mt-8" />
 */