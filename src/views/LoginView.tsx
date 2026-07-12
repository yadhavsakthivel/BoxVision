import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, ShieldAlert, ArrowRight, Loader2, Sparkles, Check } from 'lucide-react';

interface LoginViewProps {
  onLoginSuccess: (token: string, user: any) => void;
  onNavigateToRegister: () => void;
}

export default function LoginView({ onLoginSuccess, onNavigateToRegister }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Please fill in all fields.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed. Please check your credentials.');
      }

      setSuccess(true);
      
      // Delay transition for success animation to play out
      setTimeout(() => {
        onLoginSuccess(data.token, data.user);
      }, 1000);

    } catch (err: any) {
      setErrorMsg(err.message || 'Login failed. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-6 bg-[#0a0a0a] overflow-hidden font-sans antialiased text-[#ededed]">
      
      {/* Geometric balance grid lines / background shapes */}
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
        {/* Geometric Balance Card */}
        <div className="relative bg-[#0d0d0d] border border-[#262626] rounded-3xl p-8 md:p-10 shadow-2xl">
          
          <div className="text-center mb-8">
            <motion.div
              initial={{ rotate: -10 }}
              animate={{ rotate: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex p-3 bg-[#262626] border border-[#262626] rounded-2xl mb-4 text-[#00f2fe]"
            >
              <Sparkles className="w-6 h-6 animate-pulse" />
            </motion.div>
            <h2 className="text-3xl font-bold tracking-wider text-white uppercase">BoxVision AI</h2>
            <p className="text-xs text-[#a3a3a3] mt-2 font-light uppercase tracking-wider">
              ENTER YOUR CREDENTIALS FOR SPATIAL ANALYSIS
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
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">Authentication successful</h3>
              <p className="text-xs text-[#a3a3a3] mt-1.5 uppercase tracking-wide">Deploying 3D scanning interface...</p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Email Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider">Work Email</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-[#a3a3a3]">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-11 pr-4 py-3 bg-[#0a0a0a] border border-[#262626] rounded-2xl text-sm focus:outline-none focus:border-[#0072ff] text-white placeholder-[#a3a3a3]/50"
                    required
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider">Password</label>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setErrorMsg('Password recovery is disabled for demo. Use email: demo@boxvision.ai, password: password123');
                    }}
                    className="text-[11px] font-bold text-[#00f2fe] hover:underline uppercase tracking-wider"
                  >
                    Forgot Password?
                  </a>
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-[#a3a3a3]">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-4 py-3 bg-[#0a0a0a] border border-[#262626] rounded-2xl text-sm focus:outline-none focus:border-[#0072ff] text-white placeholder-[#a3a3a3]/50"
                    required
                  />
                </div>
              </div>

              {/* Remember me & Demo credentials label */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center space-x-2 cursor-pointer text-xs text-[#a3a3a3] select-none font-bold uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded text-[#00f2fe] border-[#262626] focus:ring-0 w-3.5 h-3.5 cursor-pointer accent-[#00f2fe]"
                  />
                  <span>Remember Me</span>
                </label>
                <span className="text-[10px] font-mono text-[#a3a3a3]/70 uppercase tracking-wider">DEMO ACTIVE</span>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 px-4 bg-gradient-to-r from-[#0072ff] to-[#00f2fe] hover:opacity-95 text-white rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-lg shadow-blue-500/20 flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-75"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in to BoxVision...</span>
                  </>
                ) : (
                  <>
                    <span>Verify and Authenticate</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Separator line */}
              <div className="relative my-6 flex items-center justify-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#262626]" />
                </div>
                <span className="relative px-3 bg-[#0d0d0d] text-[10px] text-[#a3a3a3] font-bold tracking-widest uppercase">
                  Alternative
                </span>
              </div>

              {/* Google Login (UI Only) */}
              <button
                type="button"
                onClick={() => setErrorMsg('Google Single-Sign-On is simulated. Use standard registration below or the demo account: demo@boxvision.ai / password123')}
                className="w-full py-3 px-4 bg-[#0a0a0a] hover:bg-[#141416] border border-[#262626] hover:border-[#ededed]/20 rounded-2xl font-bold text-xs uppercase tracking-wider text-[#ededed] transition-all duration-200 flex items-center justify-center space-x-2 cursor-pointer"
              >
                {/* SVG Google logo */}
                <svg className="w-4 h-4 mr-1.5" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.65 1.57 15.02 1 12 1 7.37 1 3.42 3.66 1.48 7.56l3.89 3.01c.95-2.85 3.61-4.53 6.63-4.53z" />
                  <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.35H12v4.51h6.48c-.29 1.48-1.14 2.73-2.43 3.58l3.78 2.93c2.21-2.03 3.66-5.02 3.66-8.67z" />
                  <path fill="#FBBC05" d="M5.37 10.57c-.24-.72-.37-1.49-.37-2.29s.13-1.57.37-2.29L1.48 3.56C.54 5.44 0 7.55 0 9.8s.54 4.36 1.48 6.24l3.89-3.03c-.24-.72-.37-1.49-.37-2.29z" />
                  <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.78-2.93c-1.1.74-2.52 1.18-4.18 1.18-3.02 0-5.68-1.68-6.63-4.53L1.48 16.24C3.42 20.34 7.37 23 12 23z" />
                </svg>
                <span>Continue with Google SSO</span>
              </button>

            </form>
          )}

          <div className="mt-8 text-center">
            <span className="text-xs text-[#a3a3a3] uppercase tracking-wider font-light">
              New to BoxVision?{' '}
              <button
                onClick={onNavigateToRegister}
                className="font-bold text-[#00f2fe] hover:underline cursor-pointer"
              >
                Create an Account
              </button>
            </span>
          </div>

        </div>
      </motion.div>

    </div>
  );
}
