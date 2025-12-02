import React, { useState } from 'react';
import { Mail, User, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useSignUpMutation } from '../../services/authApi';
import { useAppDispatch } from '../../app/hooks';
import { setCredentials } from '../../redux/slices/authSlices';

export default function Signup() {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  const dispatch = useAppDispatch();
  const [signUp, { isLoading }] = useSignUpMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    try {
      const res = await signUp({ fullName, username, email, password }).unwrap();
      dispatch(
        setCredentials({
          user: res.user,
          accessToken: res.accessToken,
          refreshToken: res.refreshToken,
        })
      );
      navigate('/dashboard');
    } catch (err: any) {
      setErrorMessage(err?.data?.message || err?.error || 'Signup failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-white dark:bg-(--brand-dark)]">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div
            className="w-24 h-24 rounded-lg mx-auto"
            style={{
              background: 'linear-gradient(135deg,var(--brand-primary),var(--brand-primaryLight))',
            }}
          />
          <h2 className="text-2xl font-bold mt-4 text-gray-900 dark:text-white">Create Account</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-lg">
          <div>
            <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">Full name</label>
            <div className="relative">
              <input type="text" className="w-full px-4 py-3 rounded-md border border-gray-300 dark:border-slate-700 bg-transparent" value={fullName} onChange={(e)=>setFullName(e.target.value)} required />
              <User className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">Username</label>
            <div className="relative">
              <input type="text" className="w-full px-4 py-3 rounded-md border border-gray-300 dark:border-slate-700 bg-transparent" value={username} onChange={(e)=>setUsername(e.target.value)} required />
              <User className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <div className="relative">
              <input type="email" className="w-full px-4 py-3 rounded-md border border-gray-300 dark:border-slate-700 bg-transparent" value={email} onChange={(e)=>setEmail(e.target.value)} required />
              <Mail className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">Password</label>
            <div className="relative">
              <input type={show ? 'text' : 'password'} className="w-full px-4 py-3 rounded-md border border-gray-300 dark:border-slate-700 bg-transparent" value={password} onChange={(e)=>setPassword(e.target.value)} required />
              <button type="button" onClick={()=>setShow(!show)} className="absolute right-3 top-3 text-gray-400">{show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
            </div>
          </div>

          {errorMessage && <p className="text-red-500 text-sm">{errorMessage}</p>}

          <button disabled={isLoading} className="w-full bg-(--brand-primary)] text-white py-3 rounded-md hover:bg-(--brand-primaryLight)] transition">{isLoading ? 'Creating...' : 'Create account'}</button>

          <div className="text-center text-sm">
            <span className="text-gray-600 dark:text-gray-300">Already have an account? </span>
            <Link to="/login" className="text-(--brand-primary)] hover:underline">Sign in</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
