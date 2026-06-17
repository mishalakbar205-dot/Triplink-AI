import { useState } from 'react';
import { Mail, ArrowLeft } from 'lucide-react';
import AuthCard from '../../components/auth/AuthCard';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const ForgotPasswordPage = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) {
            toast.error('Please enter your email address');
            return;
        }

        setLoading(true);
        try {
            await api.post('/auth/forgot-password', { email });
            toast.success('Password reset code sent to your email!');
            // Pass email via state so the next page knows who to verify
            navigate('/reset-password', { state: { email } });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send reset code.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthCard
            title="Forgot Password?"
            subtitle="Enter your email to receive a reset code"
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div>
                    <label className="block text-text-medium font-bold mb-2 text-[11px] uppercase tracking-[0.2em]">Email Address</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Mail className="h-5 w-5 text-text-light" />
                        </div>
                        <input
                            type="email"
                            className="input-field pl-12"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={loading}
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-4 mt-2">
                    <button
                        type="submit"
                        disabled={loading}
                        className={`bg-primary text-white rounded-full w-full py-4 font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                        {loading ? <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Send Reset Code'}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/login')}
                        className="flex items-center justify-center gap-2 text-text-medium font-bold text-sm hover:text-primary transition-colors py-2"
                    >
                        <ArrowLeft className="w-4 h-4" /> Back to Login
                    </button>
                </div>
            </form>
        </AuthCard>
    );
};

export default ForgotPasswordPage;
