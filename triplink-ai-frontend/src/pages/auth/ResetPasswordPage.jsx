import { useState, useEffect } from 'react';
import { Lock, Hash, Eye, EyeOff } from 'lucide-react';
import AuthCard from '../../components/auth/AuthCard';
import toast from 'react-hot-toast';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';

const ResetPasswordPage = () => {
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    
    const navigate = useNavigate();
    const location = useLocation();
    const email = location.state?.email;

    useEffect(() => {
        // If someone navigates here directly without entering an email first, send them back
        if (!email) {
            toast.error('Session expired. Please start over.');
            navigate('/forgot-password');
        }
    }, [email, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!otp || !newPassword) {
            toast.error('Please fill in all fields');
            return;
        }

        if (otp.length !== 6) {
            toast.error('OTP must be 6 digits');
            return;
        }
        
        if (newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            await api.post('/auth/reset-password', { email, otp, newPassword });
            toast.success('Password successfully reset! You can now log in.');
            navigate('/login');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to reset password. Check your code.');
        } finally {
            setLoading(false);
        }
    };

    if (!email) return null;

    return (
        <AuthCard
            title="Set New Password"
            subtitle={`Enter the 6-digit code sent to ${email}`}
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div>
                    <label className="block text-text-medium font-bold mb-2 text-[11px] uppercase tracking-[0.2em]">6-Digit Code</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Hash className="h-5 w-5 text-text-light" />
                        </div>
                        <input
                            type="text"
                            maxLength="6"
                            className="input-field pl-12 tracking-widest font-bold"
                            placeholder="000000"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            disabled={loading}
                        />
                    </div>
                </div>

                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="text-text-medium font-bold text-[11px] uppercase tracking-[0.2em]">New Password</label>
                    </div>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Lock className="h-5 w-5 text-text-light" />
                        </div>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            className="input-field pl-12 pr-12"
                            placeholder="Must be at least 6 characters"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            disabled={loading}
                        />
                        <div
                            className="absolute inset-y-0 right-0 pr-4 flex items-center cursor-pointer text-text-light hover:text-primary transition-colors"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-4 mt-2">
                    <button
                        type="submit"
                        disabled={loading}
                        className={`bg-primary text-white rounded-full w-full py-4 font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                        {loading ? <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Reset Password'}
                    </button>
                    
                    <button
                        type="button"
                        onClick={() => navigate('/login')}
                        className="text-text-medium font-bold text-sm hover:text-primary transition-colors py-2"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </AuthCard>
    );
};

export default ResetPasswordPage;
