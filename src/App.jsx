import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from './contexts/LanguageContext';
import TopBar from './components/layout/TopBar';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import Blog from './pages/Blog';
import SinglePost from './pages/SinglePost';
import SinglePage from './pages/SinglePage';
import Category from './pages/Category';
import Tag from './pages/Tag';
import Search from './pages/Search';
import NotFound from './pages/NotFound';
import Unsubscribe from './pages/Unsubscribe';
import CookieConsent from './components/CookieConsent';
import { useSEOSettings } from './hooks/useSEOSettings';

function App() {
  const { settings: seoSettings, loading: seoLoading } = useSEOSettings();
  
  // Initialize tracking scripts when SEO settings are loaded
  useEffect(() => {
    const consent = localStorage.getItem('ads_consent');
    
    if (!seoLoading && seoSettings && consent === 'granted') {
      // Only initialize if user has given consent
      
      // Google Analytics
      if (seoSettings.googleAnalyticsId) {
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${seoSettings.googleAnalyticsId}`;
        document.head.appendChild(script);
        
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', seoSettings.googleAnalyticsId);
      }
      
      // Facebook Pixel
      if (seoSettings.facebookPixelId) {
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', seoSettings.facebookPixelId);
        fbq('track', 'PageView');
      }
    }
  }, [seoSettings, seoLoading]);
  return (
    <HelmetProvider>
      <LanguageProvider>
        <BrowserRouter>
          <div className="flex flex-col min-h-screen bg-bg">
            {/* Cookie Consent Banner */}
            <CookieConsent />
            
            {/* Top Bar */}
            <TopBar />

          {/* Header */}
          <Header />

          {/* Main Content */}
          <main className="flex-1">
            <Routes>
              {/* Homepage */}
              <Route path="/" element={<Home />} />

              {/* Blog Listing */}
              <Route path="/blog" element={<Blog />} />
              <Route path="/:lang/blog" element={<Blog />} />

              {/* Single Post */}
              <Route path="/blog/:slug" element={<SinglePost />} />
              <Route path="/:lang/blog/:slug" element={<SinglePost />} />

              {/* Category Archive */}
              <Route path="/category/:slug" element={<Category />} />
              <Route path="/:lang/category/:slug" element={<Category />} />

              {/* Tag Archive */}
              <Route path="/tag/:slug" element={<Tag />} />
              <Route path="/:lang/tag/:slug" element={<Tag />} />

              {/* Search Results */}
              <Route path="/search" element={<Search />} />
              <Route path="/:lang/search" element={<Search />} />

              {/* Static Pages */}
              <Route path="/page/:slug" element={<SinglePage />} />
              <Route path="/:lang/page/:slug" element={<SinglePage />} />
              
              {/* Common pages (can be handled by SinglePage too) */}
              <Route path="/about-us" element={<SinglePage />} />
              <Route path="/contact-us" element={<SinglePage />} />
              <Route path="/privacy-policy" element={<SinglePage />} />
              <Route path="/:lang/about-us" element={<SinglePage />} />
              <Route path="/:lang/contact-us" element={<SinglePage />} />
              <Route path="/:lang/privacy-policy" element={<SinglePage />} />
              
              {/* Newsletter Unsubscribe */}
              <Route path="/unsubscribe" element={<Unsubscribe />} />

              {/* 404 Not Found */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>

          {/* Footer */}
          <Footer />
        </div>
      </BrowserRouter>
    </LanguageProvider>
  </HelmetProvider>
);
}

export default App;