import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { frontendAPI } from '../../services/api';
import { getImageUrl, formatDate } from '../../utils/helpers';

const FeaturedSlider = () => {
  const [featuredPosts, setFeaturedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    fetchFeaturedPosts();
  }, []);

  const fetchFeaturedPosts = async () => {
    try {
      const response = await frontendAPI.getFeaturedPosts(5);
      setFeaturedPosts(response.data.posts || []);
    } catch (error) {
      console.error('Failed to fetch featured posts:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-100 animate-pulse h-96 rounded-lg mb-8" />
    );
  }

  if (featuredPosts.length === 0) {
    return null;
  }

  const activePost = featuredPosts[activeIndex];

  return (
    <section className="mb-8">
      {/* Section Title */}
      <div className="mb-4">
        <h2 className="inline-block font-heading text-2xl font-bold text-white bg-accent px-4 py-2 rounded">
          Exclusive
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main Featured Post (Left - Large) */}
        <div className="lg:col-span-2 relative group rounded-lg overflow-hidden shadow-lg h-[400px]">
          <Link to={`/blog/${activePost.slug}`} className="block h-full">
            <img
              src={getImageUrl(activePost.featured_image)}
              alt={activePost.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
            
            {/* Number Badge */}
            <div className="absolute top-4 left-4 w-12 h-12 bg-accent text-white rounded-full flex items-center justify-center font-bold text-xl shadow-lg z-10">
              {activeIndex + 1}
            </div>

            {/* Content */}
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              {/* Categories */}
              {activePost.categories && activePost.categories.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {activePost.categories.slice(0, 2).map((cat) => (
                    <span
                      key={cat.id}
                      className="text-xs px-2 py-1 bg-white/20 backdrop-blur-sm rounded"
                    >
                      {cat.name}
                    </span>
                  ))}
                </div>
              )}

              {/* Title */}
              <h3 className="font-heading font-bold text-2xl md:text-3xl mb-2 line-clamp-2">
                {activePost.title}
              </h3>

              {/* Date */}
              <p className="text-sm text-gray-300">
                {formatDate(activePost.published_at || activePost.created_at)}
              </p>
            </div>
          </Link>
        </div>

        {/* Thumbnails (Right - List of 5) */}
        <div className="space-y-3">
          {featuredPosts.map((post, index) => (
            <button
              key={post.id}
              onClick={() => setActiveIndex(index)}
              className={`w-full text-left rounded-lg overflow-hidden transition-all ${
                index === activeIndex
                  ? 'ring-2 ring-accent scale-105'
                  : 'hover:ring-2 hover:ring-gray-300'
              }`}
            >
              <div className="flex gap-3 bg-white p-2 shadow">
                {/* Number */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                  index === activeIndex
                    ? 'bg-accent text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {index + 1}
                </div>

                {/* Thumbnail */}
                <img
                  src={getImageUrl(post.featured_image)}
                  alt={post.title}
                  className="w-16 h-16 object-cover rounded flex-shrink-0"
                />

                {/* Content */}
                <div className="flex-1 min-w-0">
                  {/* Categories */}
                  {post.categories && post.categories.length > 0 && (
                    <span className="text-xs text-accent">
                      {post.categories[0].name}
                    </span>
                  )}
                  
                  {/* Title */}
                  <h4 className="font-semibold text-sm text-text line-clamp-2 mt-1">
                    {post.title}
                  </h4>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedSlider;