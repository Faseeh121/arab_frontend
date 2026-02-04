import SchemaMarkup from './SchemaMarkup';

const WebSiteSchema = ({ baseUrl }) => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Arab Times News',
    url: baseUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  return <SchemaMarkup type="website" data={schema} />;
};

export default WebSiteSchema;