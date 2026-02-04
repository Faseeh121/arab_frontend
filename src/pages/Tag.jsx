import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import PostCard from '../components/posts/PostCard';
import Sidebar from '../components/widgets/SidebarWidgets';
import AdSlot from '../components/ads/AdSlot';
import { frontendAPI, translatedContentAPI } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';

const Tag = () => {
  const { slug } = useParams();
  const { currentLang, isRTL } = useLanguage();
  const [tag, setTag] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTagPosts();
  }, [slug, currentLang]);

  const fetchTagPosts = async () => {
    try {
      setLoading(true);
      
      let response;
      if (currentLang === 'en') {
        response = await frontendAPI.getTagBySlug(slug);
      } else {
        response = await translatedContentAPI.getPostsByTag(currentLang, slug);
      }
      
      setTag(response.data.data.tag);
      setPosts(response.data.data.posts || []);
    } catch (error) {
      console.error('Failed to fetch tag:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="h-64 bg-gray-100 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!tag) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Tag Not Found</h1>
        <Link to="/" className="text-accent hover:underline">Go back to homepage</Link>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>#{tag.name} - Arab Times News</title>
        <meta name="description" content={`Articles tagged with ${tag.name}`} />
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumbs with RTL support */}
        <nav className={`text-sm text-text-light mb-6 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <Link to="/" className="hover:text-accent">
            {isRTL ? 'الرئيسية' : 'Home'}
          </Link>
          <span>{isRTL ? '←' : '/'}</span>
          <span className="text-text">#{tag.name}</span>
        </nav>

        {/* Tag Header */}
        <div className={`mb-8 ${isRTL ? 'text-right' : ''}`}>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-text mb-2">
            #{tag.name}
          </h1>
          <p className="text-sm text-text-light">
            {isRTL ? `${posts.length} مقالة` : `${posts.length} article${posts.length !== 1 ? 's' : ''}`}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {posts.length > 0 ? (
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
            ) : (
              <div className="text-center py-12">
                <p className="text-text-light text-lg">No articles found with this tag.</p>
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

export default Tag;