import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdOutlineMail,
  MdOutlineLock,
  MdOutlineVisibility,
  MdOutlineVisibilityOff,
} from 'react-icons/md';
import learnovaIcon from '../../assets/learnova-icon.png';
import { useAuth } from '../../context/authContext';

/**
 * AdminLogin Page
 * Authenticates admin against POST /api/auth/login and stores JWT.
 */
function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  // Real JWT login handler
  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Pahle Email and password daal lodu🤬🤬.');
      return;
    }

    try {
      setSubmitting(true);
      await login(email.trim(), password);
      navigate('/dashboard');
    } catch (error) {
      setErrorMessage(error.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen grid grid-cols-1 md:grid-cols-2">
      {/* Left Section: Institutional Branding (50% on Tablet & Desktop) */}
      <section className="bg-dark-navy text-on-dark-navy flex flex-col justify-between p-page-margin md:p-gutter-xl lg:p-section">
        {/* Top Brand Mark */}
        <header className="flex items-center gap-gutter-sm">
          <div className="w-10 h-10 rounded-md bg-white border border-muted-gold/80 flex items-center justify-center shrink-0 p-1 shadow-sm">
            <img
              src={learnovaIcon}
              alt="Learnova emblem"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-title text-title-md text-on-dark-navy tracking-tight">
            Learnova
          </span>
        </header>

        {/* Centered Illustration & Editorial Copy (Hidden on mobile, visible on tablet/desktop) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="hidden md:flex flex-col items-center justify-center text-center my-auto py-gutter-lg gap-gutter-xl"
        >
          {/* Modern Educational & Student Management Vector Illustration */}
          <div className="w-full max-w-xs lg:max-w-sm" aria-hidden="true">
            <svg
              viewBox="0 0 400 300"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-auto"
            >
              {/* Subtle Architectural Grid Backdrop */}
              <rect
                x="36"
                y="28"
                width="328"
                height="244"
                rx="16"
                stroke="#223240"
                strokeWidth="1.5"
              />
              <line x1="36" y1="84" x2="364" y2="84" stroke="#223240" strokeWidth="1" />
              <line x1="36" y1="148" x2="364" y2="148" stroke="#223240" strokeWidth="1" />
              <line x1="36" y1="212" x2="364" y2="212" stroke="#223240" strokeWidth="1" />

              {/* Main Academic Records Dashboard Card */}
              <rect
                x="64"
                y="54"
                width="248"
                height="180"
                rx="12"
                fill="#223240"
                stroke="#394857"
                strokeWidth="1.5"
              />
              {/* Card Top Bar */}
              <rect x="82" y="72" width="64" height="8" rx="4" fill="#c7a667" />
              <circle cx="286" cy="76" r="4" fill="#394857" />
              <circle cx="272" cy="76" r="4" fill="#394857" />

              {/* Student Record Row 1 (Active / Highlighted) */}
              <rect
                x="82"
                y="96"
                width="212"
                height="36"
                rx="8"
                fill="#10202d"
                stroke="#c7a667"
                strokeWidth="1.25"
              />
              <circle cx="102" cy="114" r="9" fill="#c7a667" />
              <rect x="120" y="107" width="84" height="6" rx="3" fill="#FFFFFF" />
              <rect
                x="120"
                y="118"
                width="52"
                height="4"
                rx="2"
                fill="#B8C8DA"
                fillOpacity="0.65"
              />
              <rect
                x="244"
                y="108"
                width="36"
                height="12"
                rx="6"
                fill="#c7a667"
                fillOpacity="0.2"
                stroke="#c7a667"
                strokeWidth="1"
              />

              {/* Student Record Row 2 */}
              <rect
                x="82"
                y="142"
                width="212"
                height="34"
                rx="8"
                fill="#10202d"
                stroke="#394857"
                strokeWidth="1"
              />
              <circle cx="102" cy="159" r="8" fill="#394857" />
              <rect
                x="120"
                y="153"
                width="72"
                height="5"
                rx="2.5"
                fill="#FFFFFF"
                fillOpacity="0.85"
              />
              <rect
                x="120"
                y="163"
                width="44"
                height="4"
                rx="2"
                fill="#B8C8DA"
                fillOpacity="0.5"
              />
              <rect x="248" y="154" width="32" height="10" rx="5" fill="#394857" />

              {/* Student Record Row 3 */}
              <rect
                x="82"
                y="186"
                width="212"
                height="34"
                rx="8"
                fill="#10202d"
                stroke="#394857"
                strokeWidth="1"
              />
              <circle cx="102" cy="203" r="8" fill="#394857" />
              <rect
                x="120"
                y="197"
                width="92"
                height="5"
                rx="2.5"
                fill="#FFFFFF"
                fillOpacity="0.85"
              />
              <rect
                x="120"
                y="207"
                width="56"
                height="4"
                rx="2"
                fill="#B8C8DA"
                fillOpacity="0.5"
              />
              <rect x="248" y="198" width="32" height="10" rx="5" fill="#394857" />

              {/* Floating Academic Crest / Mortarboard Badge (Top Right) */}
              <rect
                x="276"
                y="34"
                width="76"
                height="76"
                rx="12"
                fill="#10202d"
                stroke="#c7a667"
                strokeWidth="1.5"
              />
              <path
                d="M314 56L294 66.5L314 77L334 66.5L314 56Z"
                fill="#c7a667"
                fillOpacity="0.2"
                stroke="#c7a667"
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
              <path
                d="M302 71.5V82.5C302 86.09 307.373 89 314 89C320.627 89 326 86.09 326 82.5V71.5"
                stroke="#FFFFFF"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M334 66.5V79"
                stroke="#c7a667"
                strokeWidth="1.75"
                strokeLinecap="round"
              />

              {/* Floating Attendance & Analytics Pill (Bottom Left) */}
              <rect x="44" y="198" width="132" height="58" rx="10" fill="#FFFFFF" />
              <rect
                x="58"
                y="212"
                width="44"
                height="5"
                rx="2.5"
                fill="#10202d"
                fillOpacity="0.25"
              />
              {/* Mini Bar Chart */}
              <rect x="58" y="232" width="10" height="12" rx="2" fill="#E0E2E8" />
              <rect x="74" y="226" width="10" height="18" rx="2" fill="#E0E2E8" />
              <rect x="90" y="220" width="10" height="24" rx="2" fill="#c7a667" />
              <rect x="106" y="224" width="10" height="20" rx="2" fill="#10202d" />
              {/* Check Badge */}
              <circle cx="148" cy="227" r="14" fill="#10202d" />
              <path
                d="M142.5 227L146.5 231L154 223.5"
                stroke="#c7a667"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Value Proposition Copy */}
          <div className="flex flex-col items-center gap-gutter-md max-w-md">
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-dark-navy text-balance">
              Manage Your Campus Smarter
            </h1>
            <p className="font-body text-body-md text-text-on-dark-muted text-pretty">
              A smarter way to manage students, academic records, attendance and
              everyday institutional activities — all in one place.
            </p>
          </div>
        </motion.div>

        {/* Mobile Compact Tagline (Visible only on mobile < 768px) */}
        <div className="md:hidden pt-gutter-lg pb-gutter-xs">
          <h1 className="font-display text-display-lg-mobile text-on-dark-navy text-balance">
            Manage Your Campus Smarter
          </h1>
        </div>

        {/* Subtle Institutional Accent Line (Desktop/Tablet) */}
        <div className="hidden md:flex items-center justify-between pt-gutter-md border-t border-primary-hover">
          <span className="font-label text-label-sm text-text-on-dark-muted">
            Institutional Administration Portal
          </span>
          <span className="w-8 h-0.5 bg-muted-gold rounded-full" aria-hidden="true" />
        </div>
      </section>

      {/* Right Section: Login Form (50% on Tablet & Desktop) */}
      <section className="bg-off-white flex flex-col items-center justify-center p-page-margin md:p-gutter-xl lg:p-section">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="w-full max-w-md bg-surface border border-border rounded-md shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-xl"
        >
          {/* Form Header */}
          <header className="flex flex-col items-center text-center gap-gutter-sm">
            <h2 className="font-headline text-headline-lg text-on-surface">
              Welcome Back
            </h2>
            <p className="font-body text-body-sm text-text-secondary text-pretty">
              Sign in to access your Learnova administration dashboard.
            </p>
          </header>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg" noValidate>
            {errorMessage ? (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded bg-error/10 border border-error/30 text-error font-body text-body-sm"
              >
                {errorMessage}
              </div>
            ) : null}

            {/* Email Address Field */}
            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="font-label text-label-md text-on-surface">
                Email Address
              </span>
              <div className="relative flex items-center">
                <MdOutlineMail
                  aria-hidden="true"
                  className="text-text-muted absolute left-3.5 pointer-events-none text-[20px]"
                />
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                  placeholder="Enter your email address."
                  inputMode="email"
                  className="w-full pl-11 pr-3.5 py-2.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm placeholder:text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                />
              </div>
            </label>

            {/* Password Field with Visibility Toggle */}
            <div className="flex flex-col gap-gutter-xs w-full">
              <label
                htmlFor="password-input"
                className="font-label text-label-md text-on-surface"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <MdOutlineLock
                  aria-hidden="true"
                  className="text-text-muted absolute left-3.5 pointer-events-none text-[20px]"
                />
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  placeholder="Enter your password."
                  className="w-full pl-11 pr-11 py-2.5 rounded border border-border bg-surface text-on-surface font-body text-body-sm placeholder:text-body-sm placeholder:text-text-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:border-focus-ring focus:ring-1 focus:ring-focus-ring"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="inline-flex items-center justify-center w-9 h-9 rounded text-text-muted absolute right-1.5 transition-colors duration-state-change ease-state-change hover:text-on-surface hover:bg-surface-subtle focus:outline-none focus:ring-2 focus:ring-focus-ring"
                >
                  {showPassword ? (
                    <MdOutlineVisibilityOff className="text-[20px]" aria-hidden="true" />
                  ) : (
                    <MdOutlineVisibility className="text-[20px]" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password Row */}
            <div className="flex items-center justify-between gap-gutter-md">
              <label className="inline-flex items-center gap-gutter-sm cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="remember"
                  value="true"
                  className="w-4 h-4 rounded-sm border-border-strong text-primary focus:ring-focus-ring focus:ring-offset-0 transition-colors duration-state-change ease-state-change"
                />
                <span className="font-body text-body-sm text-text-secondary">
                  Remember me
                </span>
              </label>

              <a
                href="#forgot-password"
                className="font-label text-label-md text-on-surface rounded-sm transition-colors duration-state-change ease-state-change hover:text-muted-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                Forgot Password?
              </a>
            </div>

            {/* Full-Width Sign In Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-focus-ring focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          {/* Footer Text */}
          <footer className="pt-gutter-md border-t border-border flex flex-col items-center gap-2 text-center">
            <Link
              to="/"
              className="font-label text-label-sm text-primary hover:text-muted-gold transition-colors"
            >
              &larr; Back to Home
            </Link>
            <p className="font-body text-body-sm text-text-secondary">
              Learnova – Student Management System
            </p>
          </footer>
        </motion.div>
      </section>
    </main>
  );
}

export default AdminLogin;
