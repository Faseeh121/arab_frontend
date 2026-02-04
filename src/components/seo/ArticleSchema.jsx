import SchemaMarkup from './SchemaMarkup';
import { getImageUrl } from '../../utils/helpers';

const ArticleSchema = ({ post, baseUrl }) => {
  if (!post) return null;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.title,
    description: post.excerpt || post.meta_description,
    image: post.featured_image ? getImageUrl(post.featured_image) : undefined,
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at,
    author: {
      '@type': 'Person',
      name: post.author?.name || 'Arab Times News',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Arab Times News',
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/logo.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${baseUrl}/blog/${post.slug}`,
    },
  };

  // Add keywords if available
  if (post.meta_keywords) {
    schema.keywords = post.meta_keywords;
  }

  // Add article section (category)
  if (post.categories && post.categories.length > 0) {
    schema.articleSection = post.categories.map(cat => cat.name);
  }

  return <SchemaMarkup type="article" data={schema} />;
};

export default ArticleSchema;