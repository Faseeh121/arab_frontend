import { useState, useEffect } from 'react';
import { FaFacebook, FaTwitter, FaLinkedin, FaYoutube } from 'react-icons/fa';
import { frontendAPI } from '../../services/api';
import { formatDate } from '../../utils/helpers';

const TopBar = () => {
  const [socialLinks, setSocialLinks] = useState({});
  const currentDate = formatDate(new Date(), 'MMMM dd, yyyy');

  useEffect(() => {
    fetchSocialLinks();
  }, []);

  const fetchSocialLinks = async () => {
    try {
      const response = await frontendAPI.getSettings();
      const settings = response.data.settings || {};
      
      setSocialLinks({
        facebook: settings.social_facebook || '',
        twitter: settings.social_twitter || '',
        linkedin: settings.social_linkedin || '',
        youtube: settings.social_youtube || '',
      });
    } catch (error) {
      console.error('Failed to fetch social links:', error);
    }
  };

  const socialIcons = [
    { name: 'facebook', icon: FaFacebook, url: socialLinks.facebook },
    { name: 'twitter', icon: FaTwitter, url: socialLinks.twitter },
    { name: 'linkedin', icon: FaLinkedin, url: socialLinks.linkedin },
    { name: 'youtube', icon: FaYoutube, url: socialLinks.youtube },
  ];

  return (
    <div className="bg-gray-100 border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-10 text-sm">
          {/* Date */}
          <div className="text-text-light">
            {currentDate}
          </div>

          {/* Social Links */}
          <div className="flex items-center space-x-4">
            {socialIcons.map(({ name, icon: Icon, url }) => (
              url && (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-text-light hover:text-accent transition-colors"
                  aria-label={name}
                >
                  <Icon size={16} />
                </a>
              )
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopBar;