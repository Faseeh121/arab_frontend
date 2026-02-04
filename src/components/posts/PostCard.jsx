import { Link } from 'react-router-dom';
import { getImageUrl, formatDate, getExcerpt } from '../../utils/helpers';

const PostCard = ({ post, layout = 'grid', numbered = false, index = 0 }) => {
  if (layout === 'list') {
    return (
      <div className="flex gap-4 mb-4 pb-4 border-b border-border last:border-0">
        {/* Thumbnail */}
        <Link to={`/blog/${post.slug}`} className="flex-shrink-0">
          <img
            src={getImageUrl(post.featured_image)}
            alt={post.title}
            className="w-24 h-24 object-cover rounded"
          />
        </Link>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Categories */}
          {post.categories && post.categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {post.categories.slice(0, 2).map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  className="text-xs text-accent hover:underline"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          )}

          {/* Title */}
          <Link to={`/blog/${post.slug}`}>
            <h3 className="font-heading font-semibold text-text hover:text-accent transition-colors line-clamp-2 mb-1">
              {post.title}
            </h3>
          </Link>

          {/* Date */}
          <p className="text-xs text-text-light">
            {formatDate(post.published_at || post.created_at)}
          </p>
        </div>
      </div>
    );
  }

  // Grid layout (default)
  return (
    <article className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow relative group">
      {/* Number Badge (for featured slider) */}
      {numbered && (
        <div className="absolute top-4 left-4 z-10 w-10 h-10 bg-accent text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
          {index + 1}
        </div>
      )}

      {/* Featured Image */}
      <Link to={`/blog/${post.slug}`} className="block relative overflow-hidden">
        <img
          src={getImageUrl(post.featured_image)}
          alt={post.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </Link>

      {/* Content */}
      <div className="p-4">
        {/* Categories */}
        {post.categories && post.categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {post.categories.slice(0, 2).map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="text-xs px-2 py-1 bg-accent/10 text-accent rounded hover:bg-accent hover:text-white transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}

        {/* Title */}
        <Link to={`/blog/${post.slug}`}>
          <h3 className="font-heading font-bold text-lg text-text hover:text-accent transition-colors mb-2 line-clamp-2">
            {post.title}
          </h3>
        </Link>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-sm text-text-light mb-3 line-clamp-3">
            {getExcerpt(post.excerpt, 120)}
          </p>
        )}

        {/* Meta */}
        <div className="flex items-center justify-between text-xs text-text-light">
          <span>{formatDate(post.published_at || post.created_at)}</span>
          {post.views > 0 && (
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              {post.views}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default PostCard;