import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    const token = localStorage.getItem('triplink_token');
    if (!token) {
      setLoading(false);
      return;
    }
    
    try {
      const { data } = await api.get('/user/profile');
      setUser(data.data.user);
      setPreferences(data.data.preferences);
    } catch (error) {
      console.error('Context Auth failed:', error);
      localStorage.removeItem('triplink_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const logoutContext = () => {
    localStorage.removeItem('triplink_token');
    localStorage.removeItem('triplink_location_pref');
    localStorage.removeItem('triplink_city');
    setUser(null);
    setPreferences(null);
  };

  return (
    <AuthContext.Provider value={{ user, preferences, loading, fetchProfile, logoutContext }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
