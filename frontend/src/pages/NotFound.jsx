import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import { PRIMARY } from '../utils/styles';

function NotFound() {
  return (
    <PageLayout>
      <h1 className="text-5xl font-bold">Page not found</h1>
      <p className="mt-3 mb-8 text-lg text-stone-700">There is no page at this address. Chandigarh has no Sector 13 either.</p>
      <Link to="/" className={PRIMARY}>Go to the homepage</Link>
    </PageLayout>
  );
}

export default NotFound;
