// Search.jsx
import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import PostCard from '../components/posts/PostCard';
import Sidebar from '../components/widgets/SidebarWidgets';
import AdSlot from '../components/ads/AdSlot';
import { frontendAPI, translatedContentAPI } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';

const Search = () => {
  const [searchParams] = useSearchParams();
  const { currentLang, isRTL } = useLanguage();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (query) {
      performSearch();
    }
  }, [query, currentLang]);

  const performSearch = async () => {
    try {
      setLoading(true);
      
      let response;
      if (currentLang === 'en') {
        response = await frontendAPI.search(query);
      } else {
        response = await translatedContentAPI.search(currentLang, query);
      }
      
      console.log('Search response:', response.data);
      // The API returns data.data.posts structure
      setResults(response.data.data?.posts || []);
    } catch (error) {
      console.error('Search failed:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Search: {query} - Arab Times News</title>
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumbs with RTL support */}
        <nav className={`text-sm text-text-light mb-6 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <Link to="/" className="hover:text-accent">
            {isRTL ? 'الرئيسية' : 'Home'}
          </Link>
          <span>{isRTL ? '←' : '/'}</span>
          <span className="text-text">{isRTL ? 'نتائج البحث' : 'Search Results'}</span>
        </nav>

        {/* Search Header */}
        <div className={`mb-8 ${isRTL ? 'text-right' : ''}`}>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-text mb-2">
            {isRTL ? `نتائج البحث عن: "${query}"` : `Search Results for: "${query}"`}
          </h1>
          <p className="text-text-light">
            {loading 
              ? (isRTL ? 'جاري البحث...' : 'Searching...') 
              : (isRTL ? `تم العثور على ${results.length} نتيجة` : `${results.length} result${results.length !== 1 ? 's' : ''} found`)
            }
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {loading ? (
              <div className="space-y-6">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="bg-gray-100 rounded-lg h-48 animate-pulse" />
                ))}
              </div>
            ) : results.length > 0 ? (
              <div className="space-y-6">
                {results.map((post) => (
                  <Link
                    key={post.id}
                    to={currentLang === 'en' ? `/blog/${post.slug}` : `/${currentLang}/blog/${post.slug}`}
                  >
                    <PostCard post={post} layout="list" />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <svg
                  className="w-16 h-16 mx-auto text-gray-400 mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <h3 className="text-xl font-bold text-text mb-2">
                  {isRTL ? 'لم يتم العثور على نتائج' : 'No Results Found'}
                </h3>
                <p className="text-text-light mb-6">
                  {isRTL ? 'لم نتمكن من العثور على أي مقالات تطابق بحثك.' : "We couldn't find any articles matching your search."}
                </p>
                <Link
                  to="/"
                  className="inline-block px-6 py-2 bg-accent text-white rounded hover:bg-accent-hover transition-colors"
                >
                  {isRTL ? 'العودة للرئيسية' : 'Go to Homepage'}
                </Link>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <AdSlot placement="sidebar_top" />
            <Sidebar />
            <AdSlot placement="sidebar_mid" className="mt-6" />
          </div>
        </div>
      </div>
    </>
  );
};

export default Search;