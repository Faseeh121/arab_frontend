import { useEffect, useState } from 'react';
import SchemaMarkup from './SchemaMarkup';

const OrganizationSchema = ({ baseUrl }) => {
  const [socialLinks, setSocialLinks] = useState([]);

  useEffect(() => {
    // Get social links from settings (if available)
    // You can fetch this from API or pass as props
    setSocialLinks([
      'https://facebook.com/arabtimesnews',
      'https://twitter.com/arabtimesnews',
      'https://linkedin.com/company/arabtimesnews',
      'https://youtube.com/@arabtimesnews',
    ]);
  }, []);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'NewsMediaOrganization',
    name: 'Arab Times News',
    url: baseUrl,
    logo: `${baseUrl}/logo.png`,
    description: 'Latest Saudi Arabia, UAE and Gulf News',
    sameAs: socialLinks.filter(Boolean),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Customer Service',
      email: 'contact@arabtimesnews.com',
    },
  };

  return <SchemaMarkup type="organization" data={schema} />;
};

export default OrganizationSchema;