import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, login, verifyEmail } = useAuth();
  const [mode, setMode] = useState(location.pathname === '/login' ? 'login' : 'register');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('Check your email for a secure verification link.');

  const isVerificationRoute = location.pathname === '/verify-email';

  useEffect(() => {
    setMode(location.pathname === '/login' ? 'login' : 'register');
  }, [location.pathname]);

  useEffect(() => {
    if (!isVerificationRoute) return undefined;
    const token = new URLSearchParams(location.search).get('token');
    if (!token) {
      setVerificationStatus('Open the verification link sent to your email address.');
      return undefined;
    }

    let active = true;
    setVerificationStatus('Verifying your email address...');
    verifyEmail(token)
      .then(() => {
        if (active) navigate('/dashboard', { replace: true });
      })
      .catch((err) => {
        if (active) setVerificationStatus(err.message || 'This verification link is invalid or has expired.');
      });
    return () => { active = false; };
  }, [isVerificationRoute, location.search, navigate, verifyEmail]);

  const submitRegister = async (event) => {
    event.preventDefault();
    setError('');

    const username = event.target.username.value.trim();
    const email = event.target.email.value.trim();
    const password = event.target.password.value;
    const confirmPassword = event.target.confirmPassword.value;

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await register({ username, email, password });
      navigate('/verify-email', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitLogin = async (event) => {
    event.preventDefault();
    setError('');

    const email = event.target.email.value.trim();
    const password = event.target.password.value;

    setIsSubmitting(true);
    try {
      await login({ email, password });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isVerificationRoute) {
    return (
      <div className="min-h-screen bg-[#0b0c10] flex justify-center items-center px-4 font-sans text-[#c5c6c7]">
        <div className="bg-[#1f2833] p-10 rounded-lg shadow-[0_4px_15px_rgba(0,0,0,0.5)] w-full max-w-md border border-[#45a29e]/30 text-center">
          <h2 className="text-[#66fcf1] text-2xl font-bold mb-5 uppercase tracking-widest">Verify your email</h2>
          <p role="status" className="text-sm leading-6">{verificationStatus}</p>
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="mt-7 w-full py-3 bg-[#45a29e] hover:bg-[#66fcf1] text-[#0b0c10] font-black uppercase tracking-widest rounded transition-colors"
          >
            Return to registration
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0c10] flex justify-center items-center px-4 font-sans text-[#c5c6c7]">
      <div className="bg-[#1f2833] p-10 rounded-lg shadow-[0_4px_15px_rgba(0,0,0,0.5)] w-full max-w-md border border-[#45a29e]/30">
        <h2 className="text-center text-[#66fcf1] text-2xl font-bold mb-8 uppercase tracking-widest">
          {mode === 'register' ? 'Register Access' : 'Sign In'}
        </h2>

        <div className="mb-6 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => { setMode('register'); navigate('/register', { replace: true }); }}
            className={`py-2.5 text-xs font-black uppercase tracking-widest rounded ${
              mode === 'register'
                ? 'bg-[#45a29e] text-[#0b0c10]'
                : 'bg-[#0b0c10] text-[#45a29e] border border-[#45a29e]/40'
            }`}
          >
            Register
          </button>
          <button
            type="button"
            onClick={() => { setMode('login'); navigate('/login', { replace: true }); }}
            className={`py-2.5 text-xs font-black uppercase tracking-widest rounded ${
              mode === 'login'
                ? 'bg-[#45a29e] text-[#0b0c10]'
                : 'bg-[#0b0c10] text-[#45a29e] border border-[#45a29e]/40'
            }`}
          >
            Sign In
          </button>
        </div>

        {error && (
          <div className="text-[#0b0c10] bg-[#ff4c4c] p-2 rounded text-sm text-center font-bold mb-4">
            {error}
          </div>
        )}

        {mode === 'register' ? (
          <form onSubmit={submitRegister} className="space-y-5">
            <div>
              <label className="block mb-2 font-bold text-sm uppercase tracking-wider text-[#45a29e]">Username</label>
              <input type="text" name="username" required className="w-full p-2.5 border border-[#45a29e] rounded bg-[#0b0c10] text-white focus:outline-none focus:border-[#66fcf1]" />
            </div>
            <div>
              <label className="block mb-2 font-bold text-sm uppercase tracking-wider text-[#45a29e]">Email Address</label>
              <input type="email" name="email" required className="w-full p-2.5 border border-[#45a29e] rounded bg-[#0b0c10] text-white focus:outline-none focus:border-[#66fcf1]" />
            </div>
            <div>
              <label className="block mb-2 font-bold text-sm uppercase tracking-wider text-[#45a29e]">Password</label>
              <input type="password" name="password" minLength="12" maxLength="128" autoComplete="new-password" required className="w-full p-2.5 border border-[#45a29e] rounded bg-[#0b0c10] text-white focus:outline-none focus:border-[#66fcf1]" />
            </div>
            <div>
              <label className="block mb-2 font-bold text-sm uppercase tracking-wider text-[#45a29e]">Confirm Password</label>
              <input type="password" name="confirmPassword" minLength="12" maxLength="128" autoComplete="new-password" required className="w-full p-2.5 border border-[#45a29e] rounded bg-[#0b0c10] text-white focus:outline-none focus:border-[#66fcf1]" />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-[#45a29e] hover:bg-[#66fcf1] disabled:opacity-50 text-[#0b0c10] font-black uppercase tracking-widest rounded transition-colors mt-4"
            >
              {isSubmitting ? 'Processing...' : 'Create Account'}
            </button>
          </form>
        ) : (
          <form onSubmit={submitLogin} className="space-y-5">
            <div>
              <label className="block mb-2 font-bold text-sm uppercase tracking-wider text-[#45a29e]">Email Address</label>
              <input type="email" name="email" required className="w-full p-2.5 border border-[#45a29e] rounded bg-[#0b0c10] text-white focus:outline-none focus:border-[#66fcf1]" />
            </div>
            <div>
              <label className="block mb-2 font-bold text-sm uppercase tracking-wider text-[#45a29e]">Password</label>
              <input type="password" name="password" maxLength="128" autoComplete="current-password" required className="w-full p-2.5 border border-[#45a29e] rounded bg-[#0b0c10] text-white focus:outline-none focus:border-[#66fcf1]" />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-[#45a29e] hover:bg-[#66fcf1] disabled:opacity-50 text-[#0b0c10] font-black uppercase tracking-widest rounded transition-colors mt-4"
            >
              {isSubmitting ? 'Processing...' : 'Sign In'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
