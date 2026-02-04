// Category.jsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import PostCard from '../components/posts/PostCard';
import Sidebar from '../components/widgets/SidebarWidgets';
import AdSlot from '../components/ads/AdSlot';
import { frontendAPI, translatedContentAPI } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';

const Category = () => {
  const { slug } = useParams();
  const { currentLang, isRTL } = useLanguage();
  const [category, setCategory] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalPosts, setTotalPosts] = useState(0);

  useEffect(() => {
    fetchCategoryPosts(1);
  }, [slug, currentLang]);

  const fetchCategoryPosts = async (pageNum) => {
    try {
      if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      
      let response;
      if (currentLang === 'en') {
        response = await frontendAPI.getCategoryBySlug(slug, pageNum);
      } else {
        response = await translatedContentAPI.getPostsByCategory(currentLang, slug, pageNum);
      }
      
      setCategory(response.data.data.category);
      
      const newPosts = response.data.data.posts || [];
      
      if (pageNum === 1) {
        setPosts(newPosts);
      } else {
        setPosts(prev => [...prev, ...newPosts]);
      }
      
      // Check if there are more posts
      setTotalPosts(response.data.data.pagination?.totalResults || newPosts.length);
      setHasMore(newPosts.length === 12); // If we got 12 posts, there might be more
      setPage(pageNum);
    } catch (error) {
      console.error('Failed to fetch category:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadMorePosts = () => {
    if (!loadingMore && hasMore) {
      fetchCategoryPosts(page + 1);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="h-64 bg-gray-100 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Category Not Found</h1>
        <Link to="/" className="text-accent hover:underline">Go back to homepage</Link>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{category.name} - Arab Times News</title>
        <meta name="description" content={category.description || `Latest articles in ${category.name}`} />
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumbs with RTL support */}
        <nav className={`text-sm text-text-light mb-6 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <Link to="/" className="hover:text-accent">
            {isRTL ? 'الرئيسية' : 'Home'}
          </Link>
          <span>{isRTL ? '←' : '/'}</span>
          <span className="text-text">{category.name}</span>
        </nav>

        {/* Category Header */}
        <div className={`mb-8 ${isRTL ? 'text-right' : ''}`}>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-text mb-2">
            {category.name}
          </h1>
          {category.description && (
            <p className="text-text-light">{category.description}</p>
          )}
          {/* <p className="text-sm text-text-light mt-2">
            Showing {posts.length} of {totalPosts} article{totalPosts !== 1 ? 's' : ''}
          </p> */}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {posts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {posts.map((post) => (
                    <Link
                      key={post.id}
                      to={currentLang === 'en' ? `/blog/${post.slug}` : `/${currentLang}/blog/${post.slug}`}
                    >
                      <PostCard post={post} layout="grid" />
                    </Link>
                  ))}
                </div>
                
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
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-text-light text-lg">No articles found in this category.</p>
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

export default Category;