/**
 * Truncate text to specified length
 */
export const truncateText = (text, length = 150) => {
  if (!text) return '';
  if (text.length <= length) return text;
  return text.substring(0, length).trim() + '...';
};

/**
 * Format date to readable string
 */
export const formatDate = (date, options = {}) => {
  if (!date) return '';
  const defaultOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options
  };
  return new Date(date).toLocaleDateString('en-US', defaultOptions);
};

export const stripHtml = (html) => {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '');
};

/**
 * Get excerpt from content
 */
export const getExcerpt = (content, length = 150) => {
  const text = stripHtml(content);
  return truncateText(text, length);
};

/**
 * Generate full image URL - handles both single and double slashes
 */
export const getImageUrl = (path) => {
  if (!path) return '/placeholder.jpg';
  
  // If it's already a full URL, fix any double (or more) slashes
  if (path.startsWith('http')) {
    // Replace multiple slashes with single slash, except after protocol (http://)
    return path.replace(/([^:]\/)\/+/g, '$1');
  }
  
  // Handle relative paths that might start with // or /
  let cleanPath = path;
  
  // Remove leading double slashes and convert to single slash
  if (cleanPath.startsWith('//')) {
    cleanPath = cleanPath.replace(/^\/+/, '/');
  }
  
  // Ensure path starts with single /
  if (!cleanPath.startsWith('/')) {
    cleanPath = `/${cleanPath}`;
  }
  
  const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
  
  // Remove trailing slash from baseUrl if present
  const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  
  // Combine and fix any remaining double slashes
  const fullUrl = `${cleanBaseUrl}${cleanPath}`;
  return fullUrl.replace(/([^:]\/)\/+/g, '$1');
};

/**
 * Scroll to top smoothly
 */
export const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

/**
 * Share on social media
 */
export const shareOnSocial = (platform, url, title) => {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  
  const shareUrls = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    whatsapp: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
  };
  
  if (shareUrls[platform]) {
    window.open(shareUrls[platform], '_blank', 'width=600,height=400');
  }
};

/**
 * Format number with commas
 */
export const formatNumber = (num) => {
  if (!num) return '0';
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};