
import { Helmet } from 'react-helmet-async';

/**
 * SchemaMarkup Component
 * Renders JSON-LD structured data for SEO
 */
const SchemaMarkup = ({ type, data }) => {
  if (!data) return null;

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(data)}
      </script>
    </Helmet>
  );
};

export default SchemaMarkup;