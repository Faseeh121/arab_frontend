import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Sidebar from '../components/widgets/SidebarWidgets';
import AdSlot from '../components/ads/AdSlot';
import { frontendAPI, translatedContentAPI } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';
import { getImageUrl, formatDate } from '../utils/helpers';

const Home = () => {
  const { currentLang, isRTL } = useLanguage();
  const [exclusivePosts, setExclusivePosts] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [additionalPosts, setAdditionalPosts] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [currentImage, setCurrentImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [siteInfo, setSiteInfo] = useState({});
  const [isPausedExclusive, setIsPausedExclusive] = useState(false);
  const [isPausedCarousel, setIsPausedCarousel] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [logoUrl, setLogoUrl] = useState('');
  const [showTranslationNotice, setShowTranslationNotice] = useState(false);

  useEffect(() => {
    fetchSiteInfo();
    fetchPosts();
  }, [currentLang]);

  // Auto-slide for exclusive posts (5 seconds)
  useEffect(() => {
    if (exclusivePosts.length > 0 && !isPausedExclusive) {
      const timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % exclusivePosts.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [exclusivePosts.length, isPausedExclusive]);

  // Auto-slide for center image carousel (2 seconds)
  useEffect(() => {
    if (recentPosts.length > 0 && !isPausedCarousel) {
      const timer = setInterval(() => {
        setCurrentImage((prev) => (prev + 1) % recentPosts.length);
      }, 3000);
      return () => clearInterval(timer);
    }
  }, [recentPosts.length, isPausedCarousel]);

  const fetchSiteInfo = async () => {
    try {
      const response = await frontendAPI.getSettings();
      const settings = response.data.settings || {};
      setSiteInfo({
        title: settings.site_title || 'Arab Times News',
        description: settings.site_description || 'Latest Saudi Arabia, UAE and Gulf News',
      });
      setLogoUrl(settings.logo_url || '');
    } catch (error) {
      console.error('Failed to fetch site info:', error);
    }
  };

  const fetchPosts = async () => {
    try {
      setLoading(true);
      
      let response;
      if (currentLang === 'en') {
        response = await frontendAPI.getAllPosts({
          limit: 5,
          sortBy: 'created_at',
          order: 'DESC',
        });
      } else {
        // Try to fetch translated posts
        try {
          console.log(`🌍 Fetching ${currentLang} translations...`);
          response = await translatedContentAPI.getPosts(currentLang, {
            limit: 5,
            sortBy: 'created_at',
            order: 'DESC',
          });
          
          console.log('📦 Translation API Response:', response.data);
          
          // Arab Time check the response structure
          const posts = response.data?.data?.posts || response.data?.posts || [];
          
          // Log image paths for debugging
          console.log('🖼️ Post images:', posts.map(p => ({ 
            id: p.id, 
            title: p.title?.substring(0, 30),
            featured_image: p.featured_image 
          })));
          console.log(`✅ Found ${posts.length} translated posts`);
          
          // If no translations exist, fallback to English
          if (posts.length === 0) {
            console.log(`❌ No ${currentLang} translations found, falling back to English`);
            setShowTranslationNotice(true);
            response = await frontendAPI.getAllPosts({
              limit: 5,
              sortBy: 'created_at',
              order: 'DESC',
            });
          } else {
            console.log(`✅ Using ${currentLang} translations`);
            setShowTranslationNotice(false);
          }
        } catch (error) {
          console.error(`❌ Failed to fetch ${currentLang} translations:`, error.message);
          setShowTranslationNotice(true);
          response = await frontendAPI.getAllPosts({
            limit: 5,
            sortBy: 'created_at',
            order: 'DESC',
          });
        }
      }

      const posts = response.data.data?.posts || response.data.posts || [];
      console.log('📝 Final posts to display:', posts.length, 'posts');
      if (posts.length > 0) {
        console.log('First post title:', posts[0].title);
      }
      
      setExclusivePosts(posts);
      setRecentPosts(posts);
      setHasMore(posts.length === 5);
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMorePosts = async () => {
    try {
      setLoadingMore(true);
      const nextPage = page + 1;
      
      let response;
      if (currentLang === 'en') {
        response = await frontendAPI.getAllPosts({
          page: nextPage,
          limit: 5,
          sortBy: 'created_at',
          order: 'DESC',
        });
      } else {
        response = await translatedContentAPI.getPosts(currentLang, {
          page: nextPage,
          limit: 5,
          sortBy: 'created_at',
          order: 'DESC',
        });
      }

      const newPosts = response.data.data?.posts || response.data.posts || [];
      if (newPosts.length > 0) {
        setAdditionalPosts(prev => [...prev, ...newPosts]);
        setPage(nextPage);
        setHasMore(newPosts.length === 5);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Failed to load more posts:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  // Helper function for language-aware post links
  const getPostLink = (slug) => {
    return currentLang === 'en' ? `/blog/${slug}` : `/${currentLang}/blog/${slug}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const baseUrl = import.meta.env.VITE_SITE_URL || window.location.origin;
  const currentPost = exclusivePosts[currentSlide];

  const siteTitle = siteInfo.site_name || 'Arab Times News';
  const siteDescription = siteInfo.site_description || 'Latest Saudi Arabia, UAE and Gulf News - Get the latest breaking news from Saudi Arabia, UAE, and the Gulf region. Business, sports, entertainment, and more.';

  return (
    <>
      <Helmet>
        <title>{siteInfo.title}</title>
        <meta name="description" content={siteInfo.description} />
      </Helmet>

      {/* Translation Notice Banner */}
      {showTranslationNotice && currentLang !== 'en' && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
          <div className="container mx-auto px-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className={`ml-3 ${isRTL ? 'text-right' : ''}`}>
                <p className="text-sm text-yellow-700">
                  {isRTL ? 'الترجمات غير متوفرة بعد. يتم عرض المحتوى باللغة الإنجليزية.' : 'Translations not yet available. Showing content in English.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Logo Section */}
        <div className="text-center py-6">
          {logoUrl ? (
            <img 
              src={getImageUrl(logoUrl)} 
              alt={siteInfo.title} 
              className="h-24 mx-auto"
            />
          ) : (
            <h1 className="text-4xl font-heading font-bold text-gray-900">
              {siteInfo.title}
            </h1>
          )}
        </div>

        {/* Top Banner Ad */}
        <div className="mb-8 flex justify-center">
          <AdSlot placement="header_top" className="mx-auto" />
        </div>

        {/* EXCLUSIVE Horizontal Slider Bar */}
        <div 
          className="mb-8 bg-blue-600 overflow-hidden"
          onMouseEnter={() => setIsPausedExclusive(true)}
          onMouseLeave={() => setIsPausedExclusive(false)}
        >
          <div className="flex items-center h-12">
            {/* EXCLUSIVE Badge */}
            <div className="flex-shrink-0 bg-red-600 h-full flex items-center px-6">
              <span className="text-white font-bold text-lg tracking-wider">
                EXCLUSIVE
              </span>
            </div>

            {/* Sliding Posts */}
            <div className="flex-1 overflow-hidden relative">
              <div 
                className="flex transition-all duration-[4000ms] linear"
                style={{ transform: `translateX(-${currentSlide * 100}%)` }}
              >
                {exclusivePosts.map((post, index) => (
                  <div 
                    key={post.id} 
                    className="min-w-full flex items-center px-6"
                  >
                    <div className="flex items-center space-x-3">
                      {/* Post Image Circle */}
                      <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 border-2 border-white">
                        <img
                          src={getImageUrl(post.featured_image)}
                          alt={post.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = '/placeholder.jpg';
                          }}
                        />
                      </div>
                      
                      {/* Post Title */}
                      <Link
                        to={getPostLink(post.slug)}
                        className="text-white hover:text-yellow-300 transition-colors font-medium truncate"
                      >
                        {post.title}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Three Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          {/* Left: Numbered Posts List (1-5) */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xl font-bold border-b-2 border-red-600 pb-2 mb-4">
              Latest News
            </h3>
            {recentPosts.map((post, index) => (
              <Link
                key={post.id}
                to={getPostLink(post.slug)}
                className="flex items-start space-x-3 group hover:bg-gray-50 p-2 rounded transition-colors"
              >
                <span className="flex-shrink-0 w-8 h-8 bg-red-600 text-white font-bold rounded flex items-center justify-center">
                  {index + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm leading-tight group-hover:text-red-600 transition-colors line-clamp-2">
                    {post.title}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDate(post.published_at)}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* Center: Image Carousel */}
          <div className="lg:col-span-6">
            <div 
              className="relative h-96 bg-black rounded-lg overflow-hidden shadow-xl"
              onMouseEnter={() => setIsPausedCarousel(true)}
              onMouseLeave={() => setIsPausedCarousel(false)}
            >
              {recentPosts.length > 0 && recentPosts[currentImage] && (
                <>
                  <img
                    src={getImageUrl(recentPosts[currentImage].featured_image)}
                    alt={recentPosts[currentImage].title}
                    className="w-full h-full object-cover transition-all duration-700 ease-in-out"
                    onError={(e) => {
                      e.target.src = '/placeholder.jpg';
                    }}
                  />
                  
                  {/* Logo-Type Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex items-end">
                    <div className="p-6 w-full">
                      <Link
                        to={getPostLink(recentPosts[currentImage].slug)}
                        className="block group"
                      >
                        <div className="bg-white/10 backdrop-blur-md border-2 border-white/30 rounded-lg p-4 transition-all duration-300 group-hover:bg-white/20 group-hover:border-yellow-400/50">
                          <h3 className="text-white text-2xl font-bold group-hover:text-yellow-400 transition-colors duration-300">
                            {recentPosts[currentImage].title}
                          </h3>
                        </div>
                      </Link>
                    </div>
                  </div>

                  {/* Carousel Indicators */}
                  <div className="absolute top-4 right-4 flex space-x-2">
                    {recentPosts.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImage(index)}
                        className={`w-3 h-3 rounded-full transition-all duration-300 ${
                          index === currentImage
                            ? 'bg-yellow-400 scale-125'
                            : 'bg-white/50 hover:bg-white/75'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right: 4th and 5th Posts */}
          <div className="lg:col-span-3 space-y-4">
            {recentPosts.slice(3, 5).map((post, index) => (
              <Link
                key={post.id}
                to={getPostLink(post.slug)}
                className="block group"
              >
                <div className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow">
                  <div className="relative h-40 bg-gray-200">
                    <img
                      src={getImageUrl(post.featured_image)}
                      alt={post.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = '/placeholder.jpg';
                      }}
                    />
                    <div className="absolute top-2 right-2">
                      <span className="bg-red-600 text-white px-2 py-1 text-xs font-bold">
                        {index === 0 ? '4TH' : '5TH'}
                      </span>
                    </div>
                  </div>
                  <div className="p-3">
                    <h4 className="font-bold text-sm group-hover:text-red-600 transition-colors line-clamp-2 mb-2">
                      {post.title}
                    </h4>
                    <p className="text-xs text-gray-500">
                      {formatDate(post.published_at)}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Sidebar Section with Latest Stories and Featured Story */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Advertisement */}
            <div className="flex justify-center my-6">
              <AdSlot placement="in_article_1" lazyLoad={false} />
            </div>

            {/* 1st, 2nd, 3rd Recent Posts Grid */}
            <div>
              <h2 className="text-2xl font-bold mb-6 pb-2 border-b-2 border-red-600">
                Latest Stories
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {recentPosts.slice(0, 3).map((post, index) => (
                  <Link
                    key={post.id}
                    to={getPostLink(post.slug)}
                    className="block group"
                  >
                    <div className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300">
                      <div className="relative h-48 bg-gray-200">
                        <img
                          src={getImageUrl(post.featured_image)}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.target.src = '/placeholder.jpg';
                          }}
                        />
                        <div className="absolute top-3 left-3">
                          <span className="bg-blue-600 text-white px-3 py-1 text-xs font-bold rounded">
                            {post.categories?.[0]?.name || 'General News'}
                          </span>
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-base group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">
                          {post.title}
                        </h3>
                        <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                          {post.excerpt}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDate(post.published_at)}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Large Featured Image - 5th Post Featured Story H2 ka ander likh dena */}
            {recentPosts[4] && (
              <div>
                <h2 className="text-2xl font-bold mb-6 pb-2 border-b-2 border-white-100">
                
                </h2>
                <Link
                  to={getPostLink(recentPosts[4].slug)}
                  className="block group relative overflow-hidden rounded-lg shadow-2xl"
                >
                  <div className="relative h-96 bg-gray-900">
                    <img
                      src={getImageUrl(recentPosts[4].featured_image)}
                      alt={recentPosts[4].title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.target.src = '/placeholder.jpg';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                    
                    {/* Content Overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-8">
                      <div className="max-w-4xl">
                        {/* Category Badges */}
                        <div className="flex flex-wrap gap-2 mb-4">
                          {recentPosts[4].categories?.map((category) => (
                            <span
                              key={category.id}
                              className="bg-blue-600 text-white px-3 py-1 text-sm font-semibold rounded"
                            >
                              {category.name}
                            </span>
                          ))}
                        </div>
                        
                        <h2 className="text-white text-3xl md:text-4xl font-bold mb-3 group-hover:text-yellow-400 transition-colors duration-300">
                          {recentPosts[4].title}
                        </h2>
                        <p className="text-gray-200 text-lg mb-4 line-clamp-2">
                          {recentPosts[4].excerpt}
                        </p>
                        <div className="flex items-center space-x-4 text-sm text-gray-300">
                          <span>{formatDate(recentPosts[4].published_at)}</span>
                          <span>•</span>
                          <span>{recentPosts[4].views || 0} views</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            )}

            {/* Additional posts from Load More - displayed in groups of 5 */}
            {additionalPosts.length > 0 && (
              <div className="space-y-8">
                {Array.from({ length: Math.ceil(additionalPosts.length / 5) }).map((_, groupIndex) => {
                  const startIndex = groupIndex * 5;
                  const groupPosts = additionalPosts.slice(startIndex, startIndex + 5);
                  
                  if (groupPosts.length === 0) return null;
                  
                  return (
                    <div key={startIndex} className="space-y-8">
                      {/* Latest Stories for this group (first 3 posts) */}
                      {groupPosts.slice(0, 3).length > 0 && (
                        <div>
                          <h2 className="text-2xl font-bold mb-6 pb-2 border-b-2 border-red-600">
                            More Stories
                          </h2>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {groupPosts.slice(0, 3).map((post) => (
                              <Link
                                key={post.id}
                                to={getPostLink(post.slug)}
                                className="block group"
                              >
                                <div className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300">
                                  <div className="relative h-48 bg-gray-200">
                                    <img
                                      src={getImageUrl(post.featured_image)}
                                      alt={post.title}
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                      onError={(e) => {
                                        e.target.src = '/placeholder.jpg';
                                      }}
                                    />
                                    <div className="absolute top-3 left-3">
                                      <span className="bg-blue-600 text-white px-3 py-1 text-xs font-bold rounded">
                                        {post.categories?.[0]?.name || 'General News'}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="p-4">
                                    <h3 className="font-bold text-base group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">
                                      {post.title}
                                    </h3>
                                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                                      {post.excerpt}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      {formatDate(post.published_at)}
                                    </p>
                                  </div>
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Featured Story for this group (5th post) Featured Story h2 ka ander likhna ha */}
                      {groupPosts[4] && (
                        <div>
                          <h2 className="text-2xl font-bold mb-6 pb-2 border-b-2 border-white-100">
                            
                          </h2>
                          <Link
                            to={getPostLink(groupPosts[4].slug)}
                            className="block group relative overflow-hidden rounded-lg shadow-2xl"
                          >
                            <div className="relative h-96 bg-gray-900">
                              <img
                                src={getImageUrl(groupPosts[4].featured_image)}
                                alt={groupPosts[4].title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                onError={(e) => {
                                  e.target.src = '/placeholder.jpg';
                                }}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                              
                              <div className="absolute bottom-0 left-0 right-0 p-8">
                                <div className="max-w-4xl">
                                  <div className="flex flex-wrap gap-2 mb-4">
                                    {groupPosts[4].categories?.map((category) => (
                                      <span
                                        key={category.id}
                                        className="bg-blue-600 text-white px-3 py-1 text-sm font-semibold rounded"
                                      >
                                        {category.name}
                                      </span>
                                    ))}
                                  </div>
                                  
                                  <h2 className="text-white text-3xl md:text-4xl font-bold mb-3 group-hover:text-yellow-400 transition-colors duration-300">
                                    {groupPosts[4].title}
                                  </h2>
                                  <p className="text-gray-200 text-lg mb-4 line-clamp-2">
                                    {groupPosts[4].excerpt}
                                  </p>
                                  <div className="flex items-center space-x-4 text-sm text-gray-300">
                                    <span>{formatDate(groupPosts[4].published_at)}</span>
                                    <span>•</span>
                                    <span>{groupPosts[4].views || 0} views</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Load More Button */}
            {hasMore && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={loadMorePosts}
                  disabled={loadingMore}
                  className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {loadingMore ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Loading...</span>
                    </>
                  ) : (
                    <span>Load More</span>
                  )}
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-1 space-y-6">
            <AdSlot placement="sidebar_top" />
            <Sidebar />
            <AdSlot placement="sidebar_mid" className="mt-6" />
          </div>
        </div>

        {/* Bottom Banner Ad */}
        <div className="mt-12 flex justify-center">
          <AdSlot placement="footer" />
        </div>
      </div>
    </>
  );
};

export default Home;