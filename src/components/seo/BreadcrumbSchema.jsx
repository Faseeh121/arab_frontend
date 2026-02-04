import SchemaMarkup from './SchemaMarkup';

const BreadcrumbSchema = ({ items, baseUrl }) => {
  if (!items || items.length === 0) return null;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url ? `${baseUrl}${item.url}` : undefined,
    })),
  };

  return <SchemaMarkup type="breadcrumb" data={schema} />;
};

export default BreadcrumbSchema;