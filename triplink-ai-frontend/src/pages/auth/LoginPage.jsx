import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import AuthCard from '../../components/auth/AuthCard';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { fetchProfile } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }
    
    try {
      const response = await api.post('/auth/login', { email, password });
      localStorage.setItem('triplink_token', response.data.data.token);
      
      // Seed context immediately
      await fetchProfile();

      toast.success('Login successful!');
      
      const user = response.data.data.user;
      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.profileCompleted) {
        navigate('/home');
      } else {
        navigate('/onboarding/interests');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed. Please check credentials.');
    }
  };

  return (
    <AuthCard 
      title="Welcome Back" 
      subtitle="Sign in to continue your journey"
    >
      <form onSubmit={handleLogin} className="flex flex-col gap-6">
        <div>
          <label className="block text-text-medium font-bold mb-2 text-[11px] uppercase tracking-[0.2em]">Email Address</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
               <Mail className="h-5 w-5 text-text-light" />
            </div>
            <input 
              type="email" 
              className="input-field pl-12" 
              placeholder="Email Address" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>
        
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-text-medium font-bold text-[11px] uppercase tracking-[0.2em]">Password</label>
            <button type="button" onClick={() => navigate('/forgot-password')} className="text-primary text-[11px] font-bold hover:underline uppercase tracking-widest">Forgot password?</button>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-text-light" />
            </div>
            <input 
              type={showPassword ? 'text' : 'password'} 
              className="input-field pl-12 pr-12" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div 
              className="absolute inset-y-0 right-0 pr-4 flex items-center cursor-pointer text-text-light hover:text-primary transition-colors"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-4 h-4" /> : <Eye className="h-4 h-4" />}
            </div>
          </div>
        </div>
        
        <button type="submit" className="bg-primary text-white rounded-full w-full py-4 font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all mt-2">
          Log In
        </button>
      </form>


      <div className="mt-12 text-center text-sm">
        <p className="text-text-medium font-medium">
          Don't have an account? <button onClick={() => navigate('/register')} className="text-primary font-bold hover:underline">Sign Up</button>
        </p>
      </div>
    </AuthCard>
  );
};

export default LoginPage;
