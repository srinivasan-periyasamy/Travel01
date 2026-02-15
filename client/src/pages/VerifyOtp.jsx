import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function VerifyOtp() {
  const [searchParams] = useSearchParams();
  const emailFromQuery = searchParams.get('email') || '';
  const [email, setEmail] = useState(emailFromQuery);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const { verifyOtp, resendOtp } = useAuth();
  const navigate = useNavigate();

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!email.trim() || !otp.trim()) {
      toast.error('Email and OTP are required');
      return;
    }
    setLoading(true);
    try {
      await verifyOtp(email.trim(), otp.trim());
      toast.success('Email verified. You are logged in.');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      toast.error('Enter your email first');
      return;
    }
    setResendLoading(true);
    try {
      await resendOtp(email.trim());
      toast.success('New OTP sent to your email');
    } catch (err) {
      toast.error(err.message || 'Resend failed');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '420px', margin: '0 auto' }}>
      <h1 className="page-title">Verify your email</h1>
      <div className="card">
        <div className="card-body">
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Enter the 6-digit code we sent to your email. Code expires in 10 minutes.
          </p>
          <form onSubmit={handleVerify}>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="your@email.com"
              />
            </div>
            <div className="form-group">
              <label>OTP</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                style={{ letterSpacing: '0.5em', fontVariantNumeric: 'tabular-nums' }}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
              {loading ? <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> : 'Verify'}
            </button>
          </form>
          <p style={{ marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Didn&apos;t receive the code?{' '}
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleResend} disabled={resendLoading}>
              {resendLoading ? 'Sending...' : 'Resend OTP'}
            </button>
          </p>
          <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
            <Link to="/login">Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
