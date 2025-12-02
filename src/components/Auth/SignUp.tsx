import React, { useState } from 'react';
import { Mail, User, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function Register() {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // registration logic
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-white dark:bg-[#0F172A]">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-24 h-24 rounded-lg mx-auto" style={{ background: 'linear-gradient(135deg,var(--brand-primary),var(--brand-primary-light))' }} />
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

          <button className="w-full bg-brand-primary text-white py-3 rounded-md hover:bg-brand-primary-light transition">Create account</button>

          <div className="text-center text-sm">
            <span className="text-gray-600 dark:text-gray-300">Already have an account? </span>
            <Link to="/login" className="text-(--brand-primary)]">Sign in</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
