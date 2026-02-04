import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

const NotFound = () => {
  return (
    <>
      <Helmet>
        <title>404 - Page Not Found</title>
      </Helmet>

      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-9xl font-bold text-accent mb-4">404</h1>
            <h2 className="text-3xl font-bold text-text mb-4">
              Oops! Page Not Found
            </h2>
            <p className="text-text-light text-lg mb-8">
              The page you're looking for doesn't exist or has been moved.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/"
              className="px-8 py-3 bg-accent text-white rounded-lg hover:bg-accent-hover transition-colors font-semibold"
            >
              Go to Homepage
            </Link>
            <Link
              to="/blog"
              className="px-8 py-3 border-2 border-accent text-accent rounded-lg hover:bg-accent hover:text-white transition-colors font-semibold"
            >
              Browse Articles
            </Link>
          </div>

          {/* Search Box */}
          <div className="mt-12 pt-12 border-t border-border">
            <p className="text-text mb-4">Or try searching for what you need:</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const query = e.target.search.value;
                if (query.trim()) {
                  window.location.href = `/search?q=${encodeURIComponent(query)}`;
                }
              }}
              className="flex max-w-md mx-auto"
            >
              <input
                type="text"
                name="search"
                placeholder="Search articles..."
                className="flex-1 px-4 py-3 border border-border rounded-l-lg focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-accent text-white rounded-r-lg hover:bg-accent-hover transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotFound;