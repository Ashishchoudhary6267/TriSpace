import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Auth from './pages/Auth';
import Home from './pages/Home';
import Properties from './pages/Properties';
import AdminDashboard from './pages/AdminDashboard';
import PostProperty from './pages/PostProperty';
import Favorites from './pages/Favorites';
import PropertyPage from './pages/PropertyPage';
import MyListings from './pages/MyListings';
import EditProperty from './pages/EditProperty';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import RequireAuth from './components/RequireAuth';

function App() {
  return (
    // Immediate updates: the search box is tied to the URL and would drop letters otherwise
    <Router useTransitions={false}>
      <Routes>
        {/* The homepage. '/home' is its old address, kept for existing links */}
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Navigate to="/" replace />} />

        <Route path="/login" element={<Auth />} />

        {/* If the URL is '/properties', show all properties */}
        <Route path="/properties" element={<Properties />} />
        
        {/* If the URL is '/post-property', show the Post Property form */}
        <Route path="/post-property" element={<RequireAuth><PostProperty /></RequireAuth>} />
        
        {/* If the URL is '/admin-dash', show the Admin Dashboard */}
        <Route path="/admin-dash" element={<RequireAuth adminOnly><AdminDashboard /></RequireAuth>} />

        {/* If the URL is '/favorites', show the user's saved homes */}
        <Route path="/favorites" element={<RequireAuth><Favorites /></RequireAuth>} />

        {/* One property, with its own shareable link */}
        <Route path="/property/:id" element={<PropertyPage />} />

        {/* The user's own listings */}
        <Route path="/my-listings" element={<RequireAuth><MyListings /></RequireAuth>} />
        <Route path="/my-listings/:id/edit" element={<RequireAuth><EditProperty /></RequireAuth>} />

        {/* The user's account */}
        <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />

        {/* Any other URL */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;