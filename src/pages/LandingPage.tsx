import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUIStore, ClinicalRole } from '../stores/uiStore';
import { useAuthStore } from '../stores/authStore';
import { usePatientStore } from '../stores/patientStore';
import {
  HeartPulse,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Building,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ArrowRight
} from 'lucide-react';
import { cn } from '../lib/utils';
import { GoogleAccountModal } from '../components/GoogleAccountModal';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, setActiveRole } = useUIStore();
  const { signIn, signUp, requestPasswordReset, verifyAndResetPassword, accounts } = useAuthStore();
  const { loadUserDataForEmail } = usePatientStore();

  const [activeTab, setActiveTab] = useState<'SIGN_IN' | 'SIGN_UP' | 'FORGOT_PASSWORD'>(() => {
    try {
      const hasRegistered = localStorage.getItem('nadiguard_has_registered');
      return hasRegistered ? 'SIGN_IN' : 'SIGN_UP';
    } catch (e) {
      return 'SIGN_UP';
    }
  });
  
  // Sign In State
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem('nadiguard_last_email') || 'you@hospital.org';
    } catch (e) {
      return 'you@hospital.org';
    }
  });
  const [password, setPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [signInError, setSignInError] = useState<string | null>(null);

  // Sign Up State
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState('');
  const [signUpRole, setSignUpRole] = useState<ClinicalRole>('CLINICAL_OBSERVER');
  const [signUpFacility, setSignUpFacility] = useState('St. Mary’s Maternity Hospital · Ward 3');
  const [signUpError, setSignUpError] = useState<string | null>(null);

  // Forgot Password State
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [generatedOtpHint, setGeneratedOtpHint] = useState<string | null>(null);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotSuccess, setForgotSuccess] = useState<string | null>(null);

  // Google Modal
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);

  // Handle Sign In submission
  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError(null);

    const res = signIn(email, password);
    if (!res.success) {
      setSignInError(res.error || 'Authentication failed. Please check your credentials.');
      return;
    }

    const user = res.user!;
    try {
      localStorage.setItem('nadiguard_has_registered', 'true');
      localStorage.setItem('nadiguard_last_email', user.email);
    } catch (e) {}
    login({
      name: user.name,
      nurseName: user.nurseName,
      email: user.email,
      role: user.role,
      facility: user.facility
    });
    setActiveRole(user.role, `${user.name} (${user.role.replace(/_/g, ' ')})`);
    loadUserDataForEmail(user.email);

    navigate('/role-selection');
  };

  // Handle Sign Up submission
  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setSignUpError(null);

    if (signUpPassword !== signUpConfirmPassword) {
      setSignUpError('Passwords do not match. Please re-enter.');
      return;
    }

    const res = signUp({
      name: signUpName,
      email: signUpEmail,
      password: signUpPassword,
      role: signUpRole,
      facility: signUpFacility
    });

    if (!res.success) {
      setSignUpError(res.error || 'Registration failed.');
      return;
    }

    const user = res.user!;
    try {
      localStorage.setItem('nadiguard_has_registered', 'true');
      localStorage.setItem('nadiguard_last_email', user.email);
    } catch (e) {}
    login({
      name: user.name,
      nurseName: user.nurseName,
      email: user.email,
      role: user.role,
      facility: user.facility
    });
    setActiveRole(user.role, `${user.name} (${user.role.replace(/_/g, ' ')})`);
    loadUserDataForEmail(user.email);

    navigate('/role-selection');
  };

  // Handle Forgot Password - Request OTP
  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);

    const res = requestPasswordReset(forgotEmail);
    if (!res.success) {
      setForgotError(res.error || 'Email not found.');
      return;
    }

    setGeneratedOtpHint(res.otp || null);
    setForgotStep(2);
  };

  // Handle Forgot Password - Submit New Password
  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);

    const res = verifyAndResetPassword(forgotEmail, forgotOtp, newPassword);
    if (!res.success) {
      setForgotError(res.error || 'Password reset failed.');
      return;
    }

    setForgotSuccess('Password reset successfully! Please sign in with your new password.');
    setEmail(forgotEmail);
    setPassword(newPassword);
    setForgotStep(1);
    setGeneratedOtpHint(null);
    setTimeout(() => {
      setActiveTab('SIGN_IN');
      setForgotSuccess(null);
    }, 2000);
  };

  const handleGoogleSuccess = () => {
    setIsGoogleModalOpen(false);
    navigate('/role-selection');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#ebf5fb] via-[#f2f7fc] to-[#ffffff] flex flex-col justify-between p-4 sm:p-6 lg:p-10 font-sans selection:bg-teal-500/20">
      
      {/* Main 2-Column Split matching Reference Image */}
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center flex-1 my-auto">
        
        {/* ========================================================= */}
        {/* LEFT COLUMN: BRAND HERO, HEADLINE, COPY & ARTWORK */}
        {/* ========================================================= */}
        <div className="lg:col-span-6 space-y-6 text-left">
          
          {/* Logo & Subtitle */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-sky-600 flex items-center justify-center text-white shadow-md shadow-teal-500/20">
              <HeartPulse className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold tracking-tight text-2xl text-[#0e2a47]">
                  NadiGuard AI
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium tracking-wide">
                Maternal Safety Intelligence
              </p>
            </div>
          </div>

          {/* Main Headline */}
          <div className="space-y-1">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0e2a47] leading-[1.18] tracking-tight">
              See deterioration earlier.<br />
              <span className="text-[#0e2a47]">Escalate with clarity.</span>
            </h1>
          </div>

          {/* Descriptive Copy */}
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-lg">
            From fragmented observations to one evolving patient trajectory. NadiGuard connects vital signs, symptoms, data confidence and response timing into one explainable safety workflow.
          </p>

          {/* Mother & Baby Artwork (Soft seamless vignette matching reference) */}
          <div className="relative pt-2 max-w-sm">
            <img
              src="/mother-baby-original.png"
              alt="Mother holding newborn baby"
              className="w-full h-auto object-contain [mask-image:radial-gradient(ellipse_at_center,black_65%,transparent_100%)] opacity-95 transition-opacity duration-300"
            />
          </div>

          {/* Research / Hackathon Footnote */}
          <div className="pt-2 text-xs text-sky-700 font-medium space-y-0.5">
            <p>Prototype for research and hackathon demonstration.</p>
            <p className="text-slate-500">Not for clinical decision-making.</p>
          </div>

        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: AUTHENTICATION CARD MATCHING REFERENCE */}
        {/* ========================================================= */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-slate-900/5 border border-slate-100 p-6 sm:p-8 space-y-5 text-left relative transition-all">
            
            {/* Top Sign In / Sign Up Segmented Tabs */}
            <div className="flex items-center justify-center p-1 bg-slate-50/80 rounded-xl border border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('SIGN_IN');
                  setSignInError(null);
                }}
                className={cn(
                  'flex-1 py-2 text-xs font-bold rounded-lg transition-all text-center',
                  activeTab === 'SIGN_IN'
                    ? 'bg-white text-[#0e2a47] shadow-xs border-b-2 border-teal-600'
                    : 'text-slate-500 hover:text-slate-800'
                )}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('SIGN_UP');
                  setSignUpError(null);
                }}
                className={cn(
                  'flex-1 py-2 text-xs font-bold rounded-lg transition-all text-center',
                  activeTab === 'SIGN_UP'
                    ? 'bg-white text-[#0e2a47] shadow-xs border-b-2 border-teal-600'
                    : 'text-slate-500 hover:text-slate-800'
                )}
              >
                Sign Up
              </button>
            </div>

            {/* Success message banner */}
            {forgotSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{forgotSuccess}</span>
              </div>
            )}

            {/* ======================================================= */}
            {/* 1. SIGN IN FORM */}
            {/* ======================================================= */}
            {activeTab === 'SIGN_IN' && (
              <form onSubmit={handleSignIn} className="space-y-4">
                
                <div className="space-y-0.5">
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                    Welcome to NadiGuard AI
                  </h2>
                  <p className="text-xs text-slate-500">
                    Access your account to continue
                  </p>
                </div>

                {signInError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0" />
                    <span>{signInError}</span>
                  </div>
                )}

                {/* Email address field */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@hospital.org"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/10 transition-all bg-white"
                    />
                  </div>
                </div>

                {/* Password field */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/10 transition-all bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember me + Forgot password row */}
                <div className="flex items-center justify-between text-xs pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-600 hover:text-slate-800 select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
                    />
                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email);
                      setActiveTab('FORGOT_PASSWORD');
                    }}
                    className="font-medium text-sky-700 hover:text-sky-900 transition-colors"
                  >
                    Forgot password?
                  </button>
                </div>

                {/* Sign In Button (Navy) */}
                <button
                  type="submit"
                  className="w-full bg-[#102a43] hover:bg-[#0c1f35] active:bg-[#0a1829] text-white py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold tracking-wide shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <span>Sign In</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                </button>

                {/* Quick Hint for Prototype Judges */}
                <div className="text-[11px] text-slate-400 text-center bg-slate-50 p-2 rounded-lg border border-slate-100">
                  Demo default: <span className="font-mono text-slate-700 font-semibold">you@hospital.org</span> / <span className="font-mono text-slate-700 font-semibold">demo1234</span>
                </div>

                {/* Divider: -- or -- */}
                <div className="relative flex items-center justify-center pt-1">
                  <div className="border-t border-slate-200 w-full" />
                  <span className="bg-white px-3 text-[11px] text-slate-400 uppercase font-medium absolute">
                    or
                  </span>
                </div>

                {/* Google Sign In Button */}
                <button
                  type="button"
                  onClick={() => setIsGoogleModalOpen(true)}
                  className="w-full border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/80 text-slate-700 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2.5 shadow-2xs cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z" />
                    <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                {/* Footer Switcher */}
                <div className="text-center text-xs text-slate-500 pt-2">
                  <span>Don't have an account? </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('SIGN_UP')}
                    className="font-bold text-sky-700 hover:text-sky-900 transition-colors cursor-pointer"
                  >
                    Sign up
                  </button>
                </div>

              </form>
            )}

            {/* ======================================================= */}
            {/* 2. SIGN UP FORM (REAL ACCOUNT CREATION) */}
            {/* ======================================================= */}
            {activeTab === 'SIGN_UP' && (
              <form onSubmit={handleSignUp} className="space-y-3.5">
                
                <div className="space-y-0.5">
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                    Create your account
                  </h2>
                  <p className="text-xs text-slate-500">
                    Register clinical midwife or medical observer credentials
                  </p>
                </div>

                {signUpError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0" />
                    <span>{signUpError}</span>
                  </div>
                )}

                {/* Full Name & Clinical Title */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Full Name & Title
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={signUpName}
                      onChange={(e) => setSignUpName(e.target.value)}
                      placeholder="e.g. Sister S. Rao, RM"
                      className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/10 transition-all bg-white"
                    />
                  </div>
                </div>

                {/* Email address field */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Clinical Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      value={signUpEmail}
                      onChange={(e) => setSignUpEmail(e.target.value)}
                      placeholder="name@hospital.org"
                      className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/10 transition-all bg-white"
                    />
                  </div>
                </div>

                {/* Role and Hospital */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Primary Role
                    </label>
                    <select
                      value={signUpRole}
                      onChange={(e) => setSignUpRole(e.target.value as ClinicalRole)}
                      className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-teal-600 bg-white"
                    >
                      <option value="CLINICAL_OBSERVER">Clinical Observer (Nurse/Midwife)</option>
                      <option value="CLINICAL_REVIEWER">Clinical Reviewer (Senior Doctor)</option>
                      <option value="REFERRAL_COORDINATOR">Referral Coordinator</option>
                      <option value="QUALITY_SAFETY">Quality & Safety Auditor</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Ward / Unit
                    </label>
                    <input
                      type="text"
                      value={signUpFacility}
                      onChange={(e) => setSignUpFacility(e.target.value)}
                      placeholder="Maternity LDR"
                      className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-teal-600 bg-white"
                    />
                  </div>
                </div>

                {/* Password & Confirm */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      placeholder="Min 6 chars"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-teal-600 bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Confirm
                    </label>
                    <input
                      type="password"
                      required
                      value={signUpConfirmPassword}
                      onChange={(e) => setSignUpConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-teal-600 bg-white"
                    />
                  </div>
                </div>

                {/* Submit Sign Up Button */}
                <button
                  type="submit"
                  className="w-full bg-[#102a43] hover:bg-[#0c1f35] active:bg-[#0a1829] text-white py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold tracking-wide shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-3"
                >
                  <span>Create Account & Enter</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                </button>

                {/* Footer Switcher */}
                <div className="text-center text-xs text-slate-500 pt-1">
                  <span>Already have an account? </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('SIGN_IN')}
                    className="font-bold text-sky-700 hover:text-sky-900 transition-colors cursor-pointer"
                  >
                    Sign in
                  </button>
                </div>

              </form>
            )}

            {/* ======================================================= */}
            {/* 3. FORGOT PASSWORD FLOW */}
            {/* ======================================================= */}
            {activeTab === 'FORGOT_PASSWORD' && (
              <div className="space-y-4">
                
                <div className="space-y-0.5">
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                    Reset your password
                  </h2>
                  <p className="text-xs text-slate-500">
                    {forgotStep === 1
                      ? 'Enter your registered hospital email to receive a recovery code'
                      : 'Enter the recovery OTP and choose a new password'}
                  </p>
                </div>

                {forgotError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0" />
                    <span>{forgotError}</span>
                  </div>
                )}

                {generatedOtpHint && (
                  <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900 flex items-center justify-between">
                    <div>
                      <span className="font-semibold block">Simulation Recovery Code:</span>
                      <span className="font-mono text-base font-extrabold text-teal-800">{generatedOtpHint}</span>
                    </div>
                    <span className="text-[10px] text-teal-600 font-mono">Expires in 15m</span>
                  </div>
                )}

                {forgotStep === 1 ? (
                  <form onSubmit={handleRequestOtp} className="space-y-3.5">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        Registered Email
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="email"
                          required
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          placeholder="you@hospital.org"
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-teal-600 bg-white"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#102a43] hover:bg-[#0c1f35] text-white py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold shadow-sm transition-all flex items-center justify-center gap-2"
                    >
                      <KeyRound className="w-4 h-4 text-teal-400" />
                      <span>Send Recovery Code</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleResetPassword} className="space-y-3.5">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        6-Digit Recovery Code
                      </label>
                      <input
                        type="text"
                        required
                        value={forgotOtp}
                        onChange={(e) => setForgotOtp(e.target.value)}
                        placeholder="e.g. 123456"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono tracking-widest text-slate-800 focus:outline-none focus:border-teal-600 bg-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        New Password
                      </label>
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter at least 6 characters"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-teal-600 bg-white"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-teal-700 hover:bg-teal-800 text-white py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold shadow-sm transition-all flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-white" />
                      <span>Set New Password</span>
                    </button>
                  </form>
                )}

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('SIGN_IN');
                      setForgotError(null);
                      setGeneratedOtpHint(null);
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                  >
                    ← Back to Sign In
                  </button>
                </div>

              </div>
            )}

          </div>
        </div>

      </div>

      {/* Google Account Selector Dialog */}
      <GoogleAccountModal
        isOpen={isGoogleModalOpen}
        onClose={() => setIsGoogleModalOpen(false)}
        onSuccess={handleGoogleSuccess}
      />

    </div>
  );
};
