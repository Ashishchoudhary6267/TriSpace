import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="text-center px-4 py-24">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Page not found</h1>
        <p className="text-gray-600 mb-8">This page doesn't exist or has been moved.</p>
        <Link to="/home" className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition">
          Go to Home
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
