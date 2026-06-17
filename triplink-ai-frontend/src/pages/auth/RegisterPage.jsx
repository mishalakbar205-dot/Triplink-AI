import { useState } from 'react';
import { User, Mail, Lock, Shield, Eye, EyeOff } from 'lucide-react';
import AuthCard from '../../components/auth/AuthCard';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreed: false
  });
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (!formData.agreed) {
      toast.error('You must agree to the Terms of Service');
      return;
    }
    
    try {
      await api.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password
      });
      toast.success('Registration successful! Check your email for OTP.');
      navigate('/otp', { state: { email: formData.email } });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  return (
    <AuthCard 
      title="Create Account" 
      subtitle="Join thousands of smart travelers"
    >
      <form onSubmit={handleRegister} className="flex flex-col gap-6">
        <div>
          <label className="block text-text-medium font-bold mb-2 text-[11px] uppercase tracking-[0.2em]">Full Name</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
               <User className="h-5 w-5 text-text-light" />
            </div>
            <input name="name" type="text" className="input-field pl-12" placeholder="Full Name" value={formData.name} onChange={handleChange} />
          </div>
        </div>

        <div>
          <label className="block text-text-medium font-bold mb-2 text-[11px] uppercase tracking-[0.2em]">Email Address</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
               <Mail className="h-5 w-5 text-text-light" />
            </div>
            <input name="email" type="email" className="input-field pl-12" placeholder="Email Address" value={formData.email} onChange={handleChange} />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-text-medium font-bold mb-2 text-[11px] uppercase tracking-[0.2em]">Password</label>
              <div className="relative">
                <input 
                  name="password"
                  type={showPassword ? 'text' : 'password'} 
                  className="input-field pl-5 pr-12" 
                  placeholder="Password" 
                  value={formData.password}
                  onChange={handleChange}
                />
                <div 
                  className="absolute inset-y-0 right-0 pr-4 flex items-center cursor-pointer text-text-light hover:text-primary"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-text-medium font-bold mb-2 text-[11px] uppercase tracking-[0.2em]">Confirm</label>
              <div className="relative">
                <input 
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'} 
                  className="input-field pl-5 pr-12" 
                  placeholder="Confirm" 
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
                <div 
                  className="absolute inset-y-0 right-0 pr-4 flex items-center cursor-pointer text-text-light hover:text-primary"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </div>
              </div>
            </div>
        </div>

        <div className="flex items-start gap-3 mt-1">
          <input 
            id="agreed"
            name="agreed" 
            type="checkbox" 
            className="w-5 h-5 accent-primary border-border-light rounded-lg cursor-pointer mt-0.5" 
            checked={formData.agreed}
            onChange={handleChange}
          />
          <label htmlFor="agreed" className="text-sm text-text-medium cursor-pointer leading-tight">
            I agree to the <span className="text-primary font-bold">Terms of Service</span> and <span className="text-primary font-bold">Privacy Policy</span>
          </label>
        </div>
        
        <button type="submit" className="bg-primary text-white rounded-full w-full py-4 font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
          Create Account
        </button>
      </form>

      <div className="mt-10 text-center">
        <p className="text-text-medium font-medium">
          Already have an account? <button onClick={() => navigate('/login')} className="text-primary font-bold hover:underline">Log In</button>
        </p>
      </div>
    </AuthCard>
  );
};

export default RegisterPage;
