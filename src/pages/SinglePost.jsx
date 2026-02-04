import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FaFacebook, FaTwitter, FaLinkedin, FaWhatsapp, FaEye, FaUser, FaClock } from 'react-icons/fa';
import Sidebar from '../components/widgets/SidebarWidgets';
import PostCard from '../components/posts/PostCard';
import AdSlot from '../components/ads/AdSlot';
import { translatedContentAPI, frontendAPI } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';
import TranslationBadge, { LanguageBadge } from '../components/TranslationBadge';
import { getImageUrl, formatDate, shareOnSocial } from '../utils/helpers';
import SEOHead from '../components/seo/SEOHead';
import ArticleSchema from '../components/seo/ArticleSchema';
import BreadcrumbSchema from '../components/seo/BreadcrumbSchema';

const SinglePost = () => {
  const { slug } = useParams();
  const { currentLang, isRTL } = useLanguage();
  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [originalSlug, setOriginalSlug] = useState(null);

  useEffect(() => {
    fetchPost();
    window.scrollTo(0, 0);
  }, [slug, currentLang]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      setError('');

      let response;
      
      // Fetch based on current language
      if (currentLang === 'en') {
        // Default language - use original API
        response = await frontendAPI.getPostBySlug(slug);
      } else {
        // Translated content
        response = await translatedContentAPI.getPost(currentLang, slug);
      }

      const postData = response.data.data?.post || response.data.data;
      setPost(postData);
      
      // Store original slug for language switching
      const origSlug = postData.original_slug || slug;
      setOriginalSlug(origSlug);
      // Expose to window for LanguageSwitcher access
      window.__currentPostOriginalSlug = origSlug;

      // Fetch related posts from same category
      if (postData.categories && postData.categories.length > 0) {
        fetchRelatedPosts(postData.categories[0].id, postData.id);
      }
    } catch (error) {
      console.error('Failed to fetch post:', error);
      setError('Post not found or failed to load');
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedPosts = async (categoryId, excludePostId) => {
    try {
      let response;
      
      if (currentLang === 'en') {
        response = await frontendAPI.getAllPosts({
          category: categoryId,
          limit: 4,
        });
      } else {
        response = await translatedContentAPI.getPosts(currentLang, {
          category: categoryId,
          limit: 4,
        });
      }
      
      // Filter out current post
      const posts = response.data.data?.posts || response.data.data || [];
      const filtered = posts.filter(p => p.id !== excludePostId);
      setRelatedPosts(filtered.slice(0, 3));
    } catch (error) {
      console.error('Failed to fetch related posts:', error);
    }
  };

  const handleShare = (platform) => {
    const url = window.location.href;
    const title = post?.title || '';
    shareOnSocial(platform, url, title);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gray-100 h-96 rounded-lg animate-pulse mb-8" />
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Post Not Found</h1>
        <Link to="/" className="text-accent hover:underline">
          Go back to homepage
        </Link>
      </div>
    );
  }

  const baseUrl = import.meta.env.VITE_SITE_URL || window.location.origin;

  return (
    <>
      {/* SEO Meta Tags */}
      <SEOHead
        title={post.meta_title || post.title}
        description={post.meta_description || post.excerpt}
        keywords={post.meta_keywords}
        image={post.og_image || post.featured_image}
        url={`${baseUrl}/blog/${post.slug}`}
        type="article"
        author={post.author?.name}
        publishedTime={post.published_at}
        modifiedTime={post.updated_at}
        canonical={`${baseUrl}/blog/${post.slug}`}
      />
      
      {/* Article Schema Markup */}
      <ArticleSchema post={post} baseUrl={baseUrl} />
      
      {/* Breadcrumb Schema */}
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: '/' },
          { name: post.categories?.[0]?.name || 'News', url: post.categories?.[0]?.slug ? `/category/${post.categories[0].slug}` : null },
          { name: post.title, url: null },
        ]}
        baseUrl={baseUrl}
      />

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumbs with RTL support */}
        <nav className={`text-sm text-text-light mb-6 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <Link to="/" className="hover:text-accent">
            {isRTL ? 'الرئيسية' : 'Home'}
          </Link>
          {post.categories && post.categories.length > 0 && (
            <>
              <span>{isRTL ? '←' : '/'}</span>
              <Link to={currentLang === 'en' ? `/category/${post.categories[0].slug}` : `/${currentLang}/category/${post.categories[0].slug}`} className="hover:text-accent">
                {post.categories[0].name}
              </Link>
            </>
          )}
          <span>{isRTL ? '←' : '/'}</span>
          <span className="text-text">{post.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <article className="lg:col-span-2">
            {/* Translation Badges */}
            {currentLang !== 'en' && (
              <div className={`flex gap-3 mb-4 flex-wrap ${isRTL ? 'flex-row-reverse' : ''}`}>
                <TranslationBadge 
                  isTranslated={post.is_translated}
                  translationStatus={post.translation_status}
                  language={currentLang}
                />
                <LanguageBadge 
                  language={{
                    name: currentLang === 'ar' ? 'Arabic' : currentLang === 'ur' ? 'Urdu' : currentLang === 'hi' ? 'Hindi' : 'English',
                    flag_emoji: currentLang === 'ar' ? '🇸🇦' : currentLang === 'ur' ? '🇵🇰' : currentLang === 'hi' ? '🇮🇳' : '🇬🇧'
                  }}
                  isRTL={isRTL}
                />
              </div>
            )}

            {/* Categories */}
            {post.categories && post.categories.length > 0 && (
              <div className={`flex flex-wrap gap-2 mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                {post.categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={currentLang === 'en' ? `/category/${cat.slug}` : `/${currentLang}/category/${cat.slug}`}
                    className="px-3 py-1 bg-accent text-white text-sm rounded hover:bg-accent-hover transition-colors"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Title */}
            <h1 className={`font-heading text-3xl md:text-4xl font-bold text-text mb-4 ${isRTL ? 'text-right' : ''}`}>
              {post.title}
            </h1>

            {/* Meta */}
            <div className={`flex flex-wrap items-center gap-4 text-sm text-text-light mb-6 pb-6 border-b border-border ${isRTL ? 'flex-row-reverse' : ''}`}>
              <span className="flex items-center gap-1">
                <FaClock /> {formatDate(post.published_at || post.created_at)}
              </span>
              {post.author && (
                <span className="flex items-center gap-1">
                  <FaUser /> {post.author.name}
                </span>
              )}
              {post.views > 0 && (
                <span className="flex items-center gap-1">
                  <FaEye /> {post.views} {isRTL ? 'مشاهدة' : 'views'}
                </span>
              )}
            </div>

            {/* Featured Image */}
            {post.featured_image && (
              <img
                src={getImageUrl(post.featured_image)}
                alt={post.title}
                className="w-full h-auto rounded-lg mb-6 shadow-lg"
              />
            )}

            {/* Content with RTL support */}
            <div 
              className={`prose prose-lg max-w-none mb-8 ${isRTL ? 'text-right' : ''}`}
              dir={isRTL ? 'rtl' : 'ltr'}
              style={{
                wordWrap: 'break-word'
              }}
            >
              <style>{`
                .prose strong { font-weight: 700 !important; }
                .prose em { font-style: italic !important; }
                .prose span[style*="color"] { color: inherit; }
              `}</style>
              
              {/* Render full content without slicing to avoid breaking HTML tags */}
              <div dangerouslySetInnerHTML={{ __html: post.content }} />
              
              {/* In-Article Ads after content */}
              <div className="not-prose my-8 flex justify-center">
                <AdSlot placement="in_article_1" lazyLoad={false} />
              </div>
              
              <div className="not-prose my-8 flex justify-center">
                <AdSlot placement="in_article_2" />
              </div>
            </div>

            {/* Tags with RTL support */}
            {post.tags && post.tags.length > 0 && (
              <div className={`flex flex-wrap gap-2 mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <span className="text-text-light font-semibold">
                  {isRTL ? 'الوسوم:' : 'Tags:'}
                </span>
                {post.tags.map((tag) => (
                  <Link
                    key={tag.id}
                    to={currentLang === 'en' ? `/tag/${tag.slug}` : `/${currentLang}/tag/${tag.slug}`}
                    className="px-3 py-1 bg-gray-100 text-text-light text-sm rounded hover:bg-gray-200 transition-colors"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Social Share */}
            <div className={`flex items-center gap-4 py-6 border-y border-border mb-8 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <span className="font-semibold text-text">Share:</span>
              <button
                onClick={() => handleShare('facebook')}
                className="w-10 h-10 bg-[#1877f2] text-white rounded-full flex items-center justify-center hover:opacity-80 transition-opacity"
                aria-label="Share on Facebook"
              >
                <FaFacebook size={20} />
              </button>
              <button
                onClick={() => handleShare('twitter')}
                className="w-10 h-10 bg-[#1da1f2] text-white rounded-full flex items-center justify-center hover:opacity-80 transition-opacity"
                aria-label="Share on Twitter"
              >
                <FaTwitter size={20} />
              </button>
              <button
                onClick={() => handleShare('linkedin')}
                className="w-10 h-10 bg-[#0077b5] text-white rounded-full flex items-center justify-center hover:opacity-80 transition-opacity"
                aria-label="Share on LinkedIn"
              >
                <FaLinkedin size={20} />
              </button>
              <button
                onClick={() => handleShare('whatsapp')}
                className="w-10 h-10 bg-[#25d366] text-white rounded-full flex items-center justify-center hover:opacity-80 transition-opacity"
                aria-label="Share on WhatsApp"
              >
                <FaWhatsapp size={20} />
              </button>
            </div>

            {/* Related Posts */}
            {relatedPosts.length > 0 && (
              <div>
                <h2 className={`font-heading text-2xl font-bold text-text mb-6 ${isRTL ? 'text-right' : ''}`}>
                  {isRTL ? 'مقالات ذات صلة' : 'Related Articles'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {relatedPosts.map((relatedPost) => (
                    <Link
                      key={relatedPost.id}
                      to={currentLang === 'en' ? `/blog/${relatedPost.slug}` : `/${currentLang}/blog/${relatedPost.slug}`}
                    >
                      <PostCard post={relatedPost} layout="grid" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </article>

          {/* Sidebar */}
          <aside className="lg:col-span-1 space-y-6">
            <AdSlot placement="sidebar_top" />
            <Sidebar />
            <AdSlot placement="sidebar_mid" className="mt-6" />
          </aside>
        </div>
      </div>
    </>
  );
};

export default SinglePost;