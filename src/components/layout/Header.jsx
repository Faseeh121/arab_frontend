import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBars, FaTimes, FaSearch, FaChevronDown } from 'react-icons/fa';
import { frontendAPI } from '../../services/api';
import { getImageUrl } from '../../utils/helpers';
import LanguageSwitcher from '../LanguageSwitcher';
import { useLanguage } from '../../contexts/LanguageContext';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSticky, setIsSticky] = useState(false);
  const [menuItems, setMenuItems] = useState([]);
  const [siteTitle, setSiteTitle] = useState('Arab Times News');
  const [openDropdown, setOpenDropdown] = useState(null);
  const closeTimeoutRef = useRef(null);
  const navigate = useNavigate();
  const { currentLang } = useLanguage();

  useEffect(() => {
    fetchSettings();
    fetchMenu();
    
    const handleScroll = () => {
      setIsSticky(window.scrollY > 100);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  const handleMouseEnter = (itemId) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpenDropdown(itemId);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 1500); // 1.5 seconds delay
  };

  const fetchSettings = async () => {
    try {
      const response = await frontendAPI.getSettings();
      const settings = response.data.settings || {};
      setSiteTitle(settings.site_title || 'Arab Times News');
      
      // Update favicon if provided
      if (settings.favicon_url) {
        const link = document.querySelector("link[rel~='icon']") || document.createElement('link');
        link.type = 'image/x-icon';
        link.rel = 'icon';
        link.href = settings.favicon_url;
        if (!document.querySelector("link[rel~='icon']")) {
          document.head.appendChild(link);
        }
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    }
  };

  const fetchMenu = async () => {
    try {
      const response = await frontendAPI.getMenu('header');
      setMenuItems(response.data.menu?.items || []);
    } catch (error) {
      console.error('Failed to fetch menu:', error);
    }
  };

  // Helper function to get language-aware URL
  const getLocalizedUrl = (url) => {
    if (currentLang === 'en' || !currentLang) {
      return url; // English is default, no prefix needed
    }
    
    // If URL is already prefixed with a language code, return as is
    if (url.match(/^\/[a-z]{2}\//)) {
      return url;
    }
    
    // Add language prefix for non-English languages
    return `/${currentLang}${url}`;
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setIsSearchOpen(false);
    }
  };

  return (
    <header className={`bg-white shadow-md z-50 ${isSticky ? 'fixed top-0 left-0 right-0' : 'relative'}`}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <div className="font-heading text-2xl font-bold text-gray-900">
              {siteTitle}
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className="relative group"
                onMouseEnter={() => item.children?.length > 0 && handleMouseEnter(item.id)}
                onMouseLeave={handleMouseLeave}
              >
                <Link
                  to={getLocalizedUrl(item.url)}
                  className="text-text hover:text-accent font-medium transition-colors flex items-center space-x-1"
                >
                  <span>{item.title}</span>
                  {item.children?.length > 0 && (
                    <FaChevronDown className="text-xs" />
                  )}
                </Link>
                
                {/* Dropdown Menu */}
                {item.children?.length > 0 && openDropdown === item.id && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white shadow-lg rounded-md py-2 z-50">
                    {item.children.map((child) => (
                      <Link
                        key={child.id}
                        to={getLocalizedUrl(child.url)}
                        className="block px-4 py-2 text-text hover:bg-gray-100 hover:text-accent transition-colors"
                      >
                        {child.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Search & Mobile Menu Toggle */}
          <div className="flex items-center space-x-4">
            {/* Language Switcher */}
            <LanguageSwitcher />
            
            {/* Search Button */}
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="text-text hover:text-accent transition-colors"
              aria-label="Search"
            >
              <FaSearch size={20} />
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden text-text hover:text-accent transition-colors"
              aria-label="Menu"
            >
              {isMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {isSearchOpen && (
          <div className="py-4 border-t border-border">
            <form onSubmit={handleSearch} className="flex">
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-4 py-2 border border-border rounded-l-md focus:outline-none focus:ring-2 focus:ring-accent"
                autoFocus
              />
              <button
                type="submit"
                className="px-6 py-2 bg-accent text-white rounded-r-md hover:bg-accent-hover transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="lg:hidden py-4 border-t border-border">
            <div className="flex flex-col space-y-4">
              {menuItems.map((item) => (
                <div key={item.id}>
                  <Link
                    to={getLocalizedUrl(item.url)}
                    onClick={() => setIsMenuOpen(false)}
                    className="text-text hover:text-accent font-medium transition-colors block"
                  >
                    {item.title}
                  </Link>
                  
                  {/* Child items for mobile */}
                  {item.children?.length > 0 && (
                    <div className="ml-4 mt-2 space-y-2">
                      {item.children.map((child) => (
                        <Link
                          key={child.id}
                          to={getLocalizedUrl(child.url)}
                          onClick={() => setIsMenuOpen(false)}
                          className="text-gray-600 hover:text-accent text-sm transition-colors block"
                        >
                          {child.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;