import Navbar from './Navbar';
import Footer from './Footer';

const WIDTHS = { wide: 'max-w-7xl', medium: 'max-w-5xl', narrow: 'max-w-3xl' };

/**
 * Navbar, page content and footer
 */
function PageLayout({ children, width = 'wide' }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className={`flex-1 w-full ${WIDTHS[width]} mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-20`}>{children}</main>
      <Footer />
    </div>
  );
}

export default PageLayout;
