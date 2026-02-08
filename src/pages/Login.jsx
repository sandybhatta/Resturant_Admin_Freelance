import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import GlassCard from '../components/common/GlassCard';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { Lock, Mail, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, loading: authLoading } = useAuth();

  // Auto-redirect if already logged in as admin
  useEffect(() => {
    if (!authLoading && user && isAdmin) {
        const from = location.state?.from?.pathname || '/admin/dashboard';
        navigate(from, { replace: true });
    }
  }, [user, isAdmin, authLoading, navigate, location]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please fill in all fields');

    setLoading(true);
    try {
      // 1. Authenticate with Supabase
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw new Error('Invalid email or password');

      // 2. Check Admin Role
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single();

      if (profileError || profile?.role !== 'admin') {
        await supabase.auth.signOut();
        throw new Error('Access Denied. Admin Only.');
      }

      // 3. Success
      toast.success('Welcome back, Admin!');
      navigate('/admin/dashboard');

    } catch (error) {
      console.error('Login error:', error);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-bg relative overflow-hidden font-sans">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
         <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary-500/10 rounded-full blur-[120px] animate-pulse-slow" />
         <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-md px-6">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500/20 to-primary-600/5 mb-6 ring-1 ring-primary-500/20 shadow-lg shadow-primary-500/5">
            <ShieldCheck className="w-8 h-8 text-primary-400" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">Aurora Bistro</h1>
          <p className="text-gray-400 text-sm uppercase tracking-widest font-medium">Admin Portal</p>
        </div>

        <GlassCard className="p-8 backdrop-blur-xl border-white/10 shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                Login
                <span className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse" />
            </h2>

            <form onSubmit={handleLogin} className="space-y-5">
                <Input
                    label="Email Address"
                    type="email"
                    placeholder="admin@aurorabistro.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    icon={<Mail className="text-gray-400 w-5 h-5" />}
                    className="bg-dark-input/50 focus:bg-dark-input transition-colors"
                />

                <div className="relative">
                    <Input
                        label="Password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        icon={<Lock className="text-gray-400 w-5 h-5" />}
                        className="bg-dark-input/50 focus:bg-dark-input transition-colors pr-10"
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-[34px] text-gray-400 hover:text-white transition-colors"
                    >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                </div>
                
                <Button 
                    type="submit" 
                    className="w-full py-3.5 text-base font-semibold shadow-lg shadow-primary-500/20 hover:shadow-primary-500/30 transition-all duration-300" 
                    isLoading={loading}
                >
                    Sign In
                    <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
            </form>

            <div className="mt-6 text-center">
                <p className="text-xs text-gray-500">
                    Restricted access. Authorized personnel only.
                </p>
            </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Login;
