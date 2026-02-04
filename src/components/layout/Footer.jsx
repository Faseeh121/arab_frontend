import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaLinkedin, FaYoutube } from 'react-icons/fa';
import { frontendAPI } from '../../services/api';
import { formatDate } from '../../utils/helpers';

const Footer = () => {
  const [siteInfo, setSiteInfo] = useState({});
  const [recentPosts, setRecentPosts] = useState([]);
  const [socialLinks, setSocialLinks] = useState({});
  const [footerMenuItems, setFooterMenuItems] = useState([]);

  useEffect(() => {
    fetchFooterData();
  }, []);

  const fetchFooterData = async () => {
    try {
      // Fetch settings
      const settingsRes = await frontendAPI.getSettings();
      const settings = settingsRes.data.settings || {};
      
      setSiteInfo({
        title: settings.site_title || 'Arab Times News',
        description: settings.site_description || '',
        company: settings.company_name || 'Arab Times News LLC',
        address: settings.contact_address || 'Sharjah Media City, UAE',
      });

      setSocialLinks({
        facebook: settings.social_facebook || '',
        twitter: settings.social_twitter || '',
        linkedin: settings.social_linkedin || '',
        youtube: settings.social_youtube || '',
      });

      // Fetch recent posts
      const postsRes = await frontendAPI.getAllPosts({ limit: 3 });
      setRecentPosts(postsRes.data.data?.posts || []);

      // Fetch footer menu from menu builder
      const menuRes = await frontendAPI.getMenu('footer');
      setFooterMenuItems(menuRes.data.menu?.items || []);
    } catch (error) {
      console.error('Failed to fetch footer data:', error);
    }
  };

  const socialIcons = [
    { name: 'Facebook', icon: FaFacebook, url: socialLinks.facebook },
    { name: 'Twitter', icon: FaTwitter, url: socialLinks.twitter },
    { name: 'Linkedin', icon: FaLinkedin, url: socialLinks.linkedin },
    { name: 'Youtube', icon: FaYoutube, url: socialLinks.youtube },
  ];

  return (
    <footer className="bg-gray-900 text-white pt-12 pb-6 mt-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Column 1: Company Info */}
          <div>
            <h3 className="font-heading text-xl font-bold mb-4">
              {siteInfo.company}
            </h3>
            <p className="text-gray-400 text-sm mb-4">
              {siteInfo.address}
            </p>
            {siteInfo.description && (
              <p className="text-gray-400 text-sm">
                {siteInfo.description}
              </p>
            )}
          </div>

          {/* Column 2: Recent Posts */}
          <div>
            <h3 className="font-heading text-xl font-bold mb-4">
              Recent Posts
            </h3>
            <ul className="space-y-3">
              {recentPosts.map((post) => (
                <li key={post.id}>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="text-gray-400 hover:text-white text-sm transition-colors line-clamp-2"
                  >
                    {post.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Quick Links */}
          <div>
            <h3 className="font-heading text-xl font-bold mb-4">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {footerMenuItems.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.url}
                    className="text-gray-400 hover:text-white text-sm transition-colors block"
                  >
                    {item.title}
                  </Link>
                  
                  {/* Submenu items */}
                  {item.children && item.children.length > 0 && (
                    <ul className="ml-4 mt-2 space-y-2">
                      {item.children.map((child) => (
                        <li key={child.id}>
                          <Link
                            to={child.url}
                            className="text-gray-500 hover:text-gray-300 text-xs transition-colors block"
                          >
                            {child.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Social Media */}
          <div>
            <h3 className="font-heading text-xl font-bold mb-4">
              Follow Us
            </h3>
            <div className="flex space-x-4">
              {socialIcons.map(({ name, icon: Icon, url }) => (
                url && (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-accent transition-colors"
                    aria-label={name}
                  >
                    <Icon size={20} />
                  </a>
                )
              ))}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 pt-6 text-center">
          <p className="text-gray-400 text-sm">
            @{new Date().getFullYear()} {siteInfo.company}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;