import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { languageAPI, translatedContentAPI } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';

const LanguageSwitcher = () => {
  const [languages, setLanguages] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { currentLang, changeLanguage } = useLanguage();

  useEffect(() => {
    fetchLanguages();
    
    // Close dropdown when clicking outside
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchLanguages = async () => {
    try {
      const response = await languageAPI.getActiveLanguages();
      setLanguages(response.data.data);
    } catch (error) {
      console.error('Failed to fetch languages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageChange = async (langCode) => {
    setIsOpen(false);

    // Update language in context (this will trigger re-renders across all components)
    changeLanguage(langCode);

    // Handle route translation
    await handleRouteTranslation(langCode);
  };

  const handleRouteTranslation = async (langCode) => {
    const pathname = location.pathname;

    // If changing back to English, remove language prefix
    if (langCode === 'en') {
      // Check if we're on a blog post page
      const blogMatch = pathname.match(/^\/[a-z]{2}\/blog\/(.+)$/);
      if (blogMatch && window.__currentPostOriginalSlug) {
        // Use the original English slug stored in window
        navigate(`/blog/${window.__currentPostOriginalSlug}`);
        return;
      }
      
      // Check if we're on a page
      const pageMatch = pathname.match(/^\/[a-z]{2}\/page\/(.+)$/);
      if (pageMatch && window.__currentPageOriginalSlug) {
        // Use the original English slug stored in window
        navigate(`/page/${window.__currentPageOriginalSlug}`);
        return;
      }
      
      // For other pages, just remove language prefix
      const cleanPath = pathname.replace(/^\/[a-z]{2}\//, '/');
      if (cleanPath !== pathname) {
        navigate(cleanPath);
      }
      return;
    }

    // Extract slug from current URL (supporting both /slug and /lang/slug patterns)
    const blogMatch = pathname.match(/^(?:\/[a-z]{2})?\/blog\/(.+)$/);
    const pageMatch = pathname.match(/^(?:\/[a-z]{2})?\/page\/(.+)$/);
    const categoryMatch = pathname.match(/^(?:\/[a-z]{2})?\/category\/(.+)$/);
    const tagMatch = pathname.match(/^(?:\/[a-z]{2})?\/tag\/(.+)$/);

    try {
      if (blogMatch) {
        const slug = blogMatch[1];
        // For blog posts, check if translation exists and get translated slug
        try {
          const response = await translatedContentAPI.getPost(langCode, slug);
          const translatedPost = response.data.data?.post || response.data.data;
          // Navigate to the translated post with its translated slug
          navigate(`/${langCode}/blog/${translatedPost.slug}`);
        } catch (error) {
          // Translation doesn't exist, go to homepage
          console.warn('Translation not found, redirecting to homepage');
          navigate('/');
        }
      } else if (pageMatch) {
        const slug = pageMatch[1];
        try {
          const response = await translatedContentAPI.getPage(langCode, slug);
          const translatedPage = response.data.data?.page || response.data.data;
          navigate(`/${langCode}/page/${translatedPage.slug}`);
        } catch (error) {
          console.warn('Page translation not found, redirecting to homepage');
          navigate('/');
        }
      } else if (categoryMatch) {
        const slug = categoryMatch[1];
        navigate(`/${langCode}/category/${slug}`);
      } else if (tagMatch) {
        const slug = tagMatch[1];
        navigate(`/${langCode}/tag/${slug}`);
      } else {
        // Homepage or other pages - stay on current path
        navigate(pathname === '/' ? '/' : pathname);
      }
    } catch (error) {
      console.error('Route translation error:', error);
      navigate('/');
    }
  };

  if (loading || languages.length === 0) {
    return null;
  }

  const currentLanguage = languages.find(lang => lang.code === currentLang) || languages[0];

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
        aria-label="Select language"
      >
        <span className="text-2xl">{currentLanguage.flag_emoji || '🌐'}</span>
        <span className="hidden sm:inline text-sm font-medium text-gray-700">
          {currentLanguage.name}
        </span>
        <svg
          className={`w-4 h-4 text-gray-600 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
          <div className="px-4 py-2 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Select Language
            </p>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${
                  lang.code === currentLang ? 'bg-primary-50' : ''
                }`}
              >
                <span className="text-2xl">{lang.flag_emoji || '🌐'}</span>
                <div className="flex-1 text-left">
                  <p className={`text-sm font-medium ${
                    lang.code === currentLang ? 'text-primary-600' : 'text-gray-900'
                  }`}>
                    {lang.name}
                  </p>
                  <p className="text-xs text-gray-500">{lang.native_name}</p>
                </div>
                {lang.code === currentLang && (
                  <svg className="w-5 h-5 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
                {lang.is_rtl && (
                  <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-800 rounded">
                    RTL
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="px-4 py-2 border-t border-gray-100">
            <p className="text-xs text-gray-500 text-center">
              Translations powered by AI
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;