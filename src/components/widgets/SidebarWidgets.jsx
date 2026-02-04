import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { frontendAPI, translatedContentAPI } from '../../services/api';
import { getImageUrl, formatDate } from '../../utils/helpers';
import { useLanguage } from '../../contexts/LanguageContext';
import NewsletterWidget from './NewsletterWidget';
import PrayerTimes from './PrayerTimes';
import CurrencyConverter from './CurrencyConverter';
import GoldPriceWidget from './GoldPriceWidget';

// Search Widget
export const SearchWidget = () => {
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(query)}`;
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow mb-6">
      <h3 className="font-heading font-bold text-lg mb-4 pb-2 border-b-2 border-accent">
        Search
      </h3>
      <form onSubmit={handleSearch} className="flex">
        <input
          type="text"
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 px-3 py-2 border border-border rounded-l focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-accent text-white rounded-r hover:bg-accent-hover transition-colors"
        >
          Go
        </button>
      </form>
    </div>
  );
};

// Recent Posts Widget
export const RecentPostsWidget = ({ limit = 5 }) => {
  const { currentLang } = useLanguage();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecentPosts();
  }, [currentLang]);

  const fetchRecentPosts = async () => {
    try {
      let response;
      if (currentLang === 'en') {
        response = await frontendAPI.getAllPosts({ limit, sortBy: 'created_at', order: 'DESC' });
      } else {
        try {
          response = await translatedContentAPI.getPosts(currentLang, { limit, sortBy: 'created_at', order: 'DESC' });
          const translatedPosts = response.data?.data?.posts || [];
          if (translatedPosts.length === 0) {
            response = await frontendAPI.getAllPosts({ limit, sortBy: 'created_at', order: 'DESC' });
          }
        } catch (error) {
          response = await frontendAPI.getAllPosts({ limit, sortBy: 'created_at', order: 'DESC' });
        }
      }
      setPosts(response.data.data?.posts || response.data?.posts || []);
    } catch (error) {
      console.error('Failed to fetch recent posts:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow mb-6">
      <h3 className="font-heading font-bold text-lg mb-4 pb-2 border-b-2 border-accent">
        Recent Posts
      </h3>
      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse flex gap-3">
              <div className="w-20 h-20 bg-gray-200 rounded" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded" />
                <div className="h-3 bg-gray-200 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const postLink = currentLang === 'en' ? `/blog/${post.slug}` : `/${currentLang}/blog/${post.slug}`;
            return (
              <div key={post.id} className="flex gap-3 pb-3 border-b border-border last:border-0">
                <Link to={postLink} className="flex-shrink-0">
                  <img
                    src={getImageUrl(post.featured_image)}
                    alt={post.title}
                    className="w-20 h-20 object-cover rounded"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={postLink}>
                    <h4 className="font-semibold text-sm text-text hover:text-accent transition-colors line-clamp-2 mb-1">
                      {post.title}
                    </h4>
                  </Link>
                  <p className="text-xs text-text-light">
                    {formatDate(post.published_at || post.created_at)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Categories Widget
export const CategoriesWidget = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await frontendAPI.getCategories();
      setCategories(response.data.categories || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow mb-6">
      <h3 className="font-heading font-bold text-lg mb-4 pb-2 border-b-2 border-accent">
        Categories
      </h3>
      {loading ? (
        <div className="space-y-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-8 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
      ) : (
        <ul className="space-y-2">
          {categories.map((cat) => (
            <li key={cat.id}>
              <Link
                to={`/category/${cat.slug}`}
                className="flex items-center justify-between py-2 px-3 rounded hover:bg-gray-50 transition-colors group"
              >
                <span className="text-text group-hover:text-accent transition-colors">
                  {cat.name}
                </span>
                {cat.post_count > 0 && (
                  <span className="text-xs text-text-light bg-gray-100 px-2 py-1 rounded">
                    {cat.post_count}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

// Popular Posts Widget
export const PopularPostsWidget = ({ limit = 5 }) => {
  const { currentLang } = useLanguage();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPopularPosts();
  }, [currentLang]);

  const fetchPopularPosts = async () => {
    try {
      let response;
      if (currentLang === 'en') {
        response = await frontendAPI.getAllPosts({ limit, sortBy: 'views', order: 'DESC' });
      } else {
        try {
          response = await translatedContentAPI.getPosts(currentLang, { limit, sortBy: 'views', order: 'DESC' });
          const translatedPosts = response.data?.data?.posts || [];
          if (translatedPosts.length === 0) {
            response = await frontendAPI.getAllPosts({ limit, sortBy: 'views', order: 'DESC' });
          }
        } catch (error) {
          response = await frontendAPI.getAllPosts({ limit, sortBy: 'views', order: 'DESC' });
        }
      }
      setPosts(response.data.data?.posts || response.data?.posts || []);
    } catch (error) {
      console.error('Failed to fetch popular posts:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow mb-6">
      <h3 className="font-heading font-bold text-lg mb-4 pb-2 border-b-2 border-accent">
        Popular Posts
      </h3>
      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded mb-2" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <ol className="space-y-3 list-decimal list-inside">
          {posts.map((post, index) => {
            const postLink = currentLang === 'en' ? `/blog/${post.slug}` : `/${currentLang}/blog/${post.slug}`;
            return (
              <li key={post.id} className="pb-3 border-b border-border last:border-0">
                <Link
                  to={postLink}
                  className="text-text hover:text-accent transition-colors line-clamp-2"
                >
                  {post.title}
                </Link>
                <p className="text-xs text-text-light mt-1 ml-6">
                  {post.views} views • {formatDate(post.published_at || post.created_at)}
                </p>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
};

// Complete Sidebar Component
const Sidebar = () => {
  return (
    <aside className="space-y-6">
      <SearchWidget />
      <GoldPriceWidget />
      <PrayerTimes />
      <CurrencyConverter />
      <NewsletterWidget />
      <RecentPostsWidget />
      <CategoriesWidget />
      <PopularPostsWidget />
    </aside>
  );
};

export default Sidebar;