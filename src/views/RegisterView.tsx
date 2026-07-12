import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User, Mail, Lock, ShieldAlert, Check, ArrowRight, Loader2, Sparkles } from 'lucide-react';

interface RegisterViewProps {
  onRegisterSuccess: (token: string, user: any) => void;
  onNavigateToLogin: () => void;
}

export default function RegisterView({ onRegisterSuccess, onNavigateToLogin }: RegisterViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name || !email || !password || !confirmPassword) {
      setErrorMsg('Please fill in all fields.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (!acceptTerms) {
      setErrorMsg('You must accept the BoxVision Terms and Privacy Policy to create an account.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed. Please check input parameters.');
      }

      setSuccess(true);

      setTimeout(() => {
        onRegisterSuccess(data.token, data.user);
      }, 1000);

    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed. Please check your network connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-6 bg-[#0a0a0a] overflow-hidden font-sans antialiased text-[#ededed]">
      
      {/* Background glow and geometric outlines */}
      <div className="absolute inset-0 overflow-hidden -z-10 opacity-40">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-[#262626]/40 rounded-full" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border border-[#262626]/30 rounded-full" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] border border-[#262626]/20 rounded-full" />
        <div className="absolute -top-[20%] -left-[20%] w-[60%] h-[60%] bg-gradient-to-br from-[#0072ff]/10 to-transparent blur-[120px] rounded-full" />
        <div className="absolute -bottom-[20%] -right-[20%] w-[60%] h-[60%] bg-gradient-to-tl from-[#00f2fe]/10 to-transparent blur-[120px] rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="relative bg-[#0d0d0d] border border-[#262626] rounded-3xl p-8 md:p-10 shadow-2xl">
          
          <div className="text-center mb-8">
            <motion.div
              initial={{ rotate: 10 }}
              animate={{ rotate: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex p-3 bg-[#262626] border border-[#262626] rounded-2xl mb-4 text-[#00f2fe]"
            >
              <Sparkles className="w-6 h-6 animate-pulse" />
            </motion.div>
            <h2 className="text-3xl font-bold tracking-wider text-white uppercase">Create Account</h2>
            <p className="text-xs text-[#a3a3a3] mt-2 font-light uppercase tracking-wider">
              Register to save scanned histories and export spatial analytics.
            </p>
          </div>

          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-red-500/5 border border-red-500/20 rounded-2xl flex items-start space-x-3 text-red-400 text-xs"
            >
              <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-8 text-center"
            >
              <div className="w-16 h-16 bg-gradient-to-r from-[#0072ff] to-[#00f2fe] text-white rounded-full flex items-center justify-center mb-4">
                <Check className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">Account Provisioned</h3>
              <p className="text-xs text-[#a3a3a3] mt-1.5 uppercase tracking-wide">Booting workspace...</p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-[#a3a3a3]">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Steve Jobs"
                    className="w-full pl-11 pr-4 py-2.5 bg-[#0a0a0a] border border-[#262626] rounded-2xl text-sm focus:outline-none focus:border-[#0072ff] text-white placeholder-[#a3a3a3]/50"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-[#a3a3a3]">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="steve@apple.com"
                    className="w-full pl-11 pr-4 py-2.5 bg-[#0a0a0a] border border-[#262626] rounded-2xl text-sm focus:outline-none focus:border-[#0072ff] text-white placeholder-[#a3a3a3]/50"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider">Choose Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-[#a3a3a3]">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-4 py-2.5 bg-[#0a0a0a] border border-[#262626] rounded-2xl text-sm focus:outline-none focus:border-[#0072ff] text-white placeholder-[#a3a3a3]/50"
                    required
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider">Confirm Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-[#a3a3a3]">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-4 py-2.5 bg-[#0a0a0a] border border-[#262626] rounded-2xl text-sm focus:outline-none focus:border-[#0072ff] text-white placeholder-[#a3a3a3]/50"
                    required
                  />
                </div>
              </div>

              {/* Accept Terms */}
              <div className="pt-2">
                <label className="flex items-start space-x-2.5 cursor-pointer text-xs text-[#a3a3a3] select-none font-bold uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    className="rounded text-[#00f2fe] border-[#262626] focus:ring-0 w-4 h-4 mt-0.5 cursor-pointer accent-[#00f2fe]"
                  />
                  <span className="font-light">
                    I represent an enterprise or am an individual developer, and accept the{' '}
                    <a href="#" className="font-bold text-[#00f2fe] hover:underline uppercase">
                      License Agreement
                    </a>{' '}
                    and{' '}
                    <a href="#" className="font-bold text-[#00f2fe] hover:underline uppercase">
                      Privacy Standards
                    </a>
                    .
                  </span>
                </label>
              </div>

              {/* Register Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 px-4 bg-gradient-to-r from-[#0072ff] to-[#00f2fe] hover:opacity-95 text-white rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-lg shadow-blue-500/20 flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-75 mt-6"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Configuring server space...</span>
                  </>
                ) : (
                  <>
                    <span>Create Free Developer Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

            </form>
          )}

          <div className="mt-8 text-center">
            <span className="text-xs text-[#a3a3a3] uppercase tracking-wider font-light">
              Already have an account?{' '}
              <button
                onClick={onNavigateToLogin}
                className="font-bold text-[#00f2fe] hover:underline cursor-pointer"
              >
                Sign In Instead
              </button>
            </span>
          </div>

        </div>
      </motion.div>

    </div>
  );
}
