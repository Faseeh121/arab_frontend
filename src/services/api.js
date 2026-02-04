import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';
// Helper function to convert camelCase to snake_case
const toSnakeCase = (str) => str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);

// Helper function to convert object keys from camelCase to snake_case
const convertKeysToSnakeCase = (obj) => {
  if (Array.isArray(obj)) {
    return obj.map(item => convertKeysToSnakeCase(item));
  } else if (obj !== null && typeof obj === 'object' && !(obj instanceof Date)) {
    return Object.keys(obj).reduce((acc, key) => {
      const snakeKey = toSnakeCase(key);
      acc[snakeKey] = convertKeysToSnakeCase(obj[key]);
      return acc;
    }, {});
  }
  return obj;
};

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Accept': 'application/json; charset=utf-8',
    'ngrok-skip-browser-warning': 'true'  // Skip ngrok browser warning
  },
  responseType: 'json',
  responseEncoding: 'utf8',
});

// Response interceptor for error handling and key conversion
api.interceptors.response.use(
  (response) => {
    // Convert camelCase keys to snake_case for frontend components
    if (response.data) {
      response.data = convertKeysToSnakeCase(response.data);
    }
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data?.message || error.message);
    return Promise.reject(error);
  }
);
// Language API (Frontend)
export const languageAPI = {
  // Get all active languages
  getActiveLanguages: () => api.get('/languages'),
  
  // Check if translation exists
  checkTranslation: (type, id, lang) => 
    api.get('/translations/check', { params: { type, id, lang } }),
};

// Translated Content API
export const translatedContentAPI = {
  // Get translated post
  getPost: (lang, slug) => api.get(`/${lang}/blog/${slug}`),
  
  // Get translated page
  getPage: (lang, slug) => api.get(`/${lang}/page/${slug}`),
  
  // Get posts by language
  getPosts: (lang, params = {}) => api.get(`/${lang}/posts`, { params }),
  
  // Get posts by category (translated)
  getPostsByCategory: (lang, categorySlug, page = 1) => 
    api.get(`/${lang}/posts`, { params: { category: categorySlug, page } }),
  
  // Get posts by tag (translated)
  getPostsByTag: (lang, tagSlug, page = 1) => 
    api.get(`/${lang}/posts`, { params: { tag: tagSlug, page } }),
  
  // Search in specific language
  search: (lang, query, page = 1) => 
    api.get(`/${lang}/posts`, { params: { search: query, page } }),
};



export const frontendAPI = {
  // Posts
  getFeaturedPosts: (limit = 5) => 
    api.get('/posts', { params: { status: 'published', is_featured: true, limit } }),
  
  getAllPosts: (params = {}) => 
    api.get('/posts', { params: { status: 'published', ...params } }),
  
  getPostBySlug: (slug) => 
    api.get(`/blog/${slug}`),
  
  // Pages
  getPageBySlug: (slug) => 
    api.get(`/page/${slug}`),
  
  // Categories
  getCategories: () => 
    api.get('/categories'),
  
  getCategoryBySlug: (slug, page = 1) => 
    api.get(`/category/${slug}`, { params: { page } }),
  
  // Tags
  getTags: () => 
    api.get('/tags'),
  
  getTagBySlug: (slug) => 
    api.get(`/tag/${slug}`),
  
  // Search
  search: (query, page = 1) => 
    api.get('/search', { params: { q: query, page } }),
  
  // Menus
  getMenu: (location) => 
    api.get(`/menus`, { params: { location } }),
  
  // Settings
  getSettings: () => 
    api.get('/settings'),
  
  
  // // Ads
  // getAdsConfig: () => 
  //   api.get('/ads/config'),
  // Ads Configuration
  getAdsConfig: (params) => 
    api.get('/ads/config', { params }),
  
  trackAdClick: (adId) => 
    api.post(`/ads/${adId}/track`),

  subscribeNewsletter: (data) => api.post('/newsletter/subscribe', data),
  checkNewsletterStatus: (email) => api.get('/newsletter/check-status', { params: { email } }),
};

export default api;
