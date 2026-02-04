import { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Sidebar from '../components/widgets/SidebarWidgets';
import AdSlot from '../components/ads/AdSlot';
import { translatedContentAPI, frontendAPI } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';
import TranslationBadge, { LanguageBadge } from '../components/TranslationBadge';
import { getImageUrl } from '../utils/helpers';

const SinglePage = () => {
  const { slug: paramSlug } = useParams();
  const location = useLocation();
  const { currentLang, isRTL } = useLanguage();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [originalSlug, setOriginalSlug] = useState(null);

  // Extract slug from either /page/:slug or direct route like /about-us
  const slug = paramSlug || location.pathname.substring(1);

  useEffect(() => {
    if (slug) {
      fetchPage();
      window.scrollTo(0, 0);
    }
  }, [slug, currentLang]);

  const fetchPage = async () => {
    try {
      setLoading(true);
      setError('');

      let response;
      
      // Fetch based on current language
      if (currentLang === 'en') {
        // Default language - use original API
        response = await frontendAPI.getPageBySlug(slug);
      } else {
        // Translated content
        response = await translatedContentAPI.getPage(currentLang, slug);
      }

      const pageData = response.data.page || response.data.data;
      setPage(pageData);
      
      // Store original slug for language switching
      const origSlug = pageData.original_slug || slug;
      setOriginalSlug(origSlug);
      // Expose to window for LanguageSwitcher access
      window.__currentPageOriginalSlug = origSlug;
    } catch (error) {
      console.error('Failed to fetch page:', error);
      setError('Page not found or failed to load');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex justify-center items-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
        </div>
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg text-center">
          <h1 className="text-3xl font-bold mb-4">
            {isRTL ? 'الصفحة غير موجودة' : 'Page Not Found'}
          </h1>
          <p className="mb-4">{error || (isRTL ? 'لم يتم العثور على الصفحة المطلوبة' : 'The page you are looking for does not exist')}</p>
          <Link to="/" className="text-accent hover:underline font-semibold">
            {isRTL ? 'العودة إلى الصفحة الرئيسية' : 'Go back to homepage'}
          </Link>
        </div>
      </div>
    );
  }

  // Check template for layout
  const hasFullWidth = page.template === 'full-width';

  return (
    <>
      <Helmet>
        <title>{page.meta_title || page.title}</title>
        <meta name="description" content={page.meta_description || ''} />
        
        {/* Open Graph */}
        <meta property="og:title" content={page.meta_title || page.title} />
        <meta property="og:description" content={page.meta_description || ''} />
        <meta property="og:url" content={window.location.href} />
        <meta property="og:type" content="website" />
        
        {/* Language meta */}
        <meta property="og:locale" content={currentLang === 'ar' ? 'ar_SA' : 'en_US'} />
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumbs */}
        <nav className={`text-sm text-text-light mb-6 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <Link to="/" className="hover:text-accent">
            {isRTL ? 'الرئيسية' : 'Home'}
          </Link>
          {page.parent && (
            <>
              <span className="mx-2">{isRTL ? '←' : '→'}</span>
              <Link to={`/page/${page.parent.slug}`} className="hover:text-accent">
                {page.parent.title}
              </Link>
            </>
          )}
          <span className="mx-2">{isRTL ? '←' : '→'}</span>
          <span className="text-text">{page.title}</span>
        </nav>

        {hasFullWidth ? (
          // Full Width Layout
          <article className="max-w-5xl mx-auto">
            {/* Translation Badges */}
            <div className={`flex gap-3 mb-4 justify-center ${isRTL ? 'flex-row-reverse' : ''}`}>
              <TranslationBadge 
                isTranslated={page.is_translated}
                translationStatus={page.translation_status}
                language={currentLang}
              />
              {currentLang !== 'en' && (
                <LanguageBadge 
                  language={{ 
                    name: currentLang === 'ar' ? 'Arabic' : currentLang === 'ur' ? 'Urdu' : 'Hindi',
                    flag_emoji: currentLang === 'ar' ? '🇸🇦' : currentLang === 'ur' ? '🇵🇰' : '🇮🇳'
                  }}
                  isRTL={isRTL}
                />
              )}
            </div>

            <h1 className={`font-heading text-3xl md:text-5xl font-bold text-text mb-8 text-center ${isRTL ? 'text-right' : ''}`}>
              {page.title}
            </h1>
            <div 
              className={`prose prose-lg max-w-none ${isRTL ? 'text-right' : ''}`}
              dir={isRTL ? 'rtl' : 'ltr'}
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          </article>
        ) : (
          // Layout with Sidebar
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <article className="lg:col-span-2">
              {/* Translation Badges */}
              <div className={`flex gap-3 mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <TranslationBadge 
                  isTranslated={page.is_translated}
                  translationStatus={page.translation_status}
                  language={currentLang}
                />
                {currentLang !== 'en' && (
                  <LanguageBadge 
                    language={{ 
                      name: currentLang === 'ar' ? 'Arabic' : currentLang === 'ur' ? 'Urdu' : 'Hindi',
                      flag_emoji: currentLang === 'ar' ? '🇸🇦' : currentLang === 'ur' ? '🇵🇰' : '🇮🇳'
                    }}
                    isRTL={isRTL}
                  />
                )}
              </div>

              <h1 className={`font-heading text-3xl md:text-4xl font-bold text-text mb-6 ${isRTL ? 'text-right' : ''}`}>
                {page.title}
              </h1>
              <div 
                className={`prose prose-lg max-w-none ${isRTL ? 'text-right' : ''}`}
                dir={isRTL ? 'rtl' : 'ltr'}
                dangerouslySetInnerHTML={{ __html: page.content }}
              />
            </article>

            {/* Sidebar */}
            <aside className="lg:col-span-1 space-y-6">
              <AdSlot placement="sidebar_top" />
              <Sidebar />
              <AdSlot placement="sidebar_mid" className="mt-6" />
            </aside>
          </div>
        )}
      </div>
    </>
  );
};

export default SinglePage;