import React, { useState } from 'react';
import { Leaf, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { GoogleLogin } from '@react-oauth/google';

export const Login = () => {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleGoogleSuccess = async (credentialResponse: any) => {
    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/v1/auth/google', {
        credential: credentialResponse.credential,
      });

      if (response.data.success) {
        login(response.data.data);
      }
    } catch (err) {
      console.error('Login failed', err);
      alert('Login failed. Please verify your Google Client ID and backend connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLocalAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const endpoint = isSignUp ? '/auth/register' : '/auth/login';
      const payload = isSignUp ? { name, email, password } : { email, password };
      
      const response = await axios.post(`http://localhost:5000/api/v1${endpoint}`, payload);

      if (response.data.success) {
        login(response.data.data);
      }
    } catch (err: any) {
      console.error('Auth failed', err);
      alert(err.response?.data?.error || 'Authentication failed. Please check your details.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-color)', padding: '20px' }}>
      <div className="glass-panel" style={{ maxWidth: '400px', width: '100%', padding: '40px', textAlign: 'center' }}>
        <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '4px' }}>
          <span style={{ color: 'var(--text-main)', fontWeight: 800, fontSize: '2.5rem', letterSpacing: '-0.03em', fontFamily: 'Outfit, sans-serif' }}>Healthy</span>
          <span style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '2.5rem', position: 'relative', fontFamily: 'Outfit, sans-serif' }}>
            Chef
            <Leaf size={24} fill="var(--accent)" style={{ position: 'absolute', top: '-4px', right: '-18px', transform: 'rotate(15deg)' }} />
          </span>
        </div>
        
        <h1 style={{ fontSize: '1.5rem', marginBottom: '10px' }}>{isSignUp ? 'Create an Account' : 'Welcome Back'}</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>{isSignUp ? 'Sign up to manage your invoices' : 'Sign in to manage your invoices'}</p>

        <form onSubmit={handleLocalAuth} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '25px' }}>
          {isSignUp && (
            <input 
              type="text" 
              className="form-input" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="Full Name" 
              required
              style={{ background: 'var(--bg-color)' }}
            />
          )}
          <input 
            type="email" 
            className="form-input" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            placeholder="Email Address" 
            required
            style={{ background: 'var(--bg-color)' }}
          />
          <input 
            type="password" 
            className="form-input" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            placeholder="Password" 
            required
            minLength={6}
            style={{ background: 'var(--bg-color)' }}
          />
          
          <button type="submit" className="btn btn-primary" style={{ height: '48px', marginTop: '10px', fontSize: '1.1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }} disabled={isLoading}>
            {isLoading ? <Loader2 className="animate-spin" /> : null}
            {isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0', color: 'var(--text-muted)' }}>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
          <span style={{ padding: '0 10px', fontSize: '0.9rem' }}>OR</span>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px', minHeight: '40px' }}>
          {isLoading ? (
            <Loader2 className="animate-spin" />
          ) : (
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => {
                console.error('Google Login Failed');
                alert('Google Sign-In Failed');
              }}
              useOneTap
              theme="outline"
              size="large"
              shape="pill"
            />
          )}
        </div>

        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
          <button 
            type="button" 
            onClick={() => setIsSignUp(!isSignUp)}
            style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: 600, padding: 0 }}
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </p>

        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
};
