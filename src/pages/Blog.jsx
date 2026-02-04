import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import PostCard from '../components/posts/PostCard';
import Sidebar from '../components/widgets/SidebarWidgets';
import AdSlot from '../components/ads/AdSlot';
import { frontendAPI, translatedContentAPI } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';

const Blog = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { currentLang, isRTL } = useLanguage();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);

  useEffect(() => {
    const page = parseInt(searchParams.get('page')) || 1;
    setCurrentPage(page);
    fetchPosts(page);
  }, [searchParams, currentLang]);

  const fetchPosts = async (page) => {
    try {
      setLoading(true);
      
      let response;
      if (currentLang === 'en') {
        response = await frontendAPI.getAllPosts({
          page,
          limit: 10,
          sortBy: 'published_at',
          order: 'DESC',
        });
      } else {
        response = await translatedContentAPI.getPosts(currentLang, {
          page,
          limit: 10,
          sortBy: 'published_at',
          order: 'DESC',
        });
      }

      setPosts(response.data.posts || response.data.data?.posts || []);
      setTotalPages(response.data.totalPages || response.data.data?.totalPages || 1);
      setTotalPosts(response.data.count || response.data.data?.count || 0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    setSearchParams({ page: newPage.toString() });
  };

  const renderPagination = () => {
    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage < maxVisiblePages - 1) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    // Previous button
    if (currentPage > 1) {
      pages.push(
        <button
          key="prev"
          onClick={() => handlePageChange(currentPage - 1)}
          className="px-4 py-2 border border-border rounded hover:bg-gray-50 transition-colors"
        >
          Previous
        </button>
      );
    }

    // First page
    if (startPage > 1) {
      pages.push(
        <button
          key={1}
          onClick={() => handlePageChange(1)}
          className="px-4 py-2 border border-border rounded hover:bg-gray-50 transition-colors"
        >
          1
        </button>
      );
      if (startPage > 2) {
        pages.push(<span key="dots1" className="px-2">...</span>);
      }
    }

    // Page numbers
    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`px-4 py-2 border rounded transition-colors ${
            i === currentPage
              ? 'bg-accent text-white border-accent'
              : 'border-border hover:bg-gray-50'
          }`}
        >
          {i}
        </button>
      );
    }

    // Last page
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(<span key="dots2" className="px-2">...</span>);
      }
      pages.push(
        <button
          key={totalPages}
          onClick={() => handlePageChange(totalPages)}
          className="px-4 py-2 border border-border rounded hover:bg-gray-50 transition-colors"
        >
          {totalPages}
        </button>
      );
    }

    // Next button
    if (currentPage < totalPages) {
      pages.push(
        <button
          key="next"
          onClick={() => handlePageChange(currentPage + 1)}
          className="px-4 py-2 border border-border rounded hover:bg-gray-50 transition-colors"
        >
          Next
        </button>
      );
    }

    return pages;
  };

  return (
    <>
      <Helmet>
        <title>Blog - Arab Times News</title>
        <meta name="description" content="Browse all articles and news from Arab Times News" />
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumbs with RTL support */}
        <nav className={`text-sm text-text-light mb-6 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <Link to="/" className="hover:text-accent">
            {isRTL ? 'الرئيسية' : 'Home'}
          </Link>
          <span>{isRTL ? '←' : '/'}</span>
          <span className="text-text">{isRTL ? 'المدونة' : 'Blog'}</span>
        </nav>

        {/* Page Header */}
        <div className={`mb-8 ${isRTL ? 'text-right' : ''}`}>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-text mb-2">
            {isRTL ? 'جميع المقالات' : 'All Articles'}
          </h1>
          <p className="text-text-light">
            {isRTL ? `عرض ${totalPosts} مقالة` : `Showing ${totalPosts} article${totalPosts !== 1 ? 's' : ''}`}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {loading ? (
              <div className="space-y-6">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="bg-gray-100 rounded-lg h-48 animate-pulse" />
                ))}
              </div>
            ) : posts.length > 0 ? (
              <>
                <div className="space-y-6">
                  {posts.map((post) => (
                    <Link
                      key={post.id}
                      to={currentLang === 'en' ? `/blog/${post.slug}` : `/${currentLang}/blog/${post.slug}`}
                    >
                      <PostCard post={post} layout="list" />
                    </Link>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8 flex-wrap">
                    {renderPagination()}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-text-light text-lg">No articles found.</p>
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

export default Blog;