import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './useAuth';
import { useToast } from './useToast';
import { getFavoriteProperties, togglePropertyFavorite } from '../api/properties';

/**
 * The logged-in user's favourite property ids, and a function to toggle one
 */
export const useFavorites = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { pathname, search } = useLocation();
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    if (!isAuthenticated) return;
    getFavoriteProperties()
      .then((data) => setFavorites(data.map((p) => p._id)))
      .catch((err) => console.error('Error fetching favorites:', err));
  }, [isAuthenticated]);

  const toggleFavorite = async (propertyId) => {
    if (!isAuthenticated) {
      toast.success('Log in to save homes');
      navigate('/login', { state: { from: pathname + search } });
      return;
    }
    try {
      const data = await togglePropertyFavorite(propertyId);
      setFavorites(data.favorites);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return { favorites: isAuthenticated ? favorites : [], toggleFavorite };
};
