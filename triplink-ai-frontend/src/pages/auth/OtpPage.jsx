import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Globe, Send } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const OtpPage = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timeLeft, setTimeLeft] = useState(45);
  const [isShaking, setIsShaking] = useState(false);
  const inputRefs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();
  const { fetchProfile } = useAuth();

  const email = location.state?.email || 'user@example.com';

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timerId = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timerId);
  }, [timeLeft]);

  const handleChange = (index, value) => {
    // Only allow numbers
    const val = value.replace(/[^0-9]/g, '');
    if (!val && value !== '') return;
    
    const newOtp = [...otp];
    newOtp[index] = val.slice(-1);
    setOtp(newOtp);

    // Auto-focus next
    if (val !== '' && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length < 6) {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      toast.error('Please enter all 6 digits');
      return;
    }
    
    try {
      const response = await api.post('/auth/verify-otp', { email, otp: code });
      localStorage.setItem('triplink_token', response.data.data.token);
      
      // Seed context immediately
      await fetchProfile();
      
      toast.success('Email verified successfully!');
      if (response.data.data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/onboarding/interests');
      }
    } catch (error) {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      toast.error(error.response?.data?.message || 'Invalid OTP. Try again.');
    }
  };

  const handleResend = async () => {
    try {
      await api.post('/auth/resend-otp', { email });
      toast.success('OTP resent!');
      setTimeLeft(45);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to resend OTP');
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-6 relative overflow-hidden">
      
      <div className={`bg-card-white rounded-[40px] p-10 md:p-12 w-full max-w-[500px] z-10 shadow-[0_20px_60px_rgba(0,0,0,0.03)] border border-border-light relative animate-in fade-in zoom-in-95 duration-500 ${isShaking ? 'shake-animation' : ''}`}>
        
        {/* 🔙 Back Arrow */}
        <button 
          onClick={() => navigate('/register')}
          className="absolute top-10 left-10 bg-brand-bg hover:bg-white hover:shadow-lg p-3 rounded-2xl transition-all text-text-medium hover:text-primary border border-transparent hover:border-border-light"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* 🚀 Branding (Small) */}
        <div className="flex justify-center mb-10 pt-4">
           <div className="relative bg-primary w-12 h-12 rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
              <Globe className="text-white w-7 h-7" />
              <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                  <Send className="text-primary w-3 h-3 rotate-[-15deg]" />
              </div>
            </div>
        </div>

        <div className="text-center mb-10">
          <h1 className="text-[34px] font-bold text-text-dark mb-3 leading-tight tracking-tight">Verify Your Email</h1>
          <p className="text-text-medium text-lg leading-relaxed">
            Enter the 6-digit code sent to <br />
            <span className="font-bold text-text-dark">{email}</span>
          </p>
        </div>

        <div className="flex justify-between gap-3 mb-10">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className="w-full h-16 rounded-2xl bg-brand-bg border-2 border-transparent text-center text-2xl font-bold text-text-dark focus:border-primary focus:bg-white focus:shadow-xl outline-none transition-all"
            />
          ))}
        </div>

        <button onClick={handleVerify} className="bg-primary text-white rounded-full w-full py-4.5 font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
          Verify
        </button>

        <div className="mt-10 text-center flex flex-col gap-2">
          <p className="text-text-medium font-medium">
            Didn't receive code?{' '}
            {timeLeft === 0 ? (
              <button onClick={handleResend} className="text-primary font-bold hover:underline">
                Resend OTP
              </button>
            ) : (
              <span className="text-text-light font-bold">Resend OTP</span>
            )}
          </p>
          {timeLeft > 0 && (
            <p className="text-text-light text-xs font-bold uppercase tracking-widest">Available in {timeLeft}s</p>
          )}
        </div>
      </div>
      
      {/* Footer Branding */}
      <div className="absolute bottom-10 text-center w-full">
        <p className="text-[10px] text-text-light font-bold uppercase tracking-[0.4em] opacity-40">
           ✦ Secure Verification ✦
        </p>
      </div>

      <style>{`
        .shake-animation {
          animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
          transform: translate3d(0, 0, 0);
        }
        @keyframes shake {
          10%, 90% { transform: translate3d(-1px, 0, 0); }
          20%, 80% { transform: translate3d(2px, 0, 0); }
          30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
          40%, 60% { transform: translate3d(4px, 0, 0); }
        }
      `}</style>
    </div>
  );
};

export default OtpPage;
