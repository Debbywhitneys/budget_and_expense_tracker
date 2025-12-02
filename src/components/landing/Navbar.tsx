import  { useState } from 'react';
import { Menu, X } from 'lucide-react';
import ThemeToggle from '../ui/ThemeToggle';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 w-full bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-sm border-b border-gray-200 dark:border-slate-800 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg" style={{
              background: 'linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-primary-light) 100%)'
            }} />
            <Link to="/" className="ml-2 text-xl font-bold text-gray-900 dark:text-white">BudgetTracker</Link>
          </div>

          <div className="hidden md:flex items-center space-x-6">
            <a href="#features" className="text-gray-700 dark:text-gray-200 hover:text-brand-primary">Features</a>
            <a href="#how-it-works" className="text-gray-700 dark:text-gray-200 hover:text-brand-primary">How It Works</a>
            <a href="#pricing" className="text-gray-700 dark:text-gray-200 hover:text-brand-primary">Pricing</a>

            <ThemeToggle />

            <Link to="/login" className="text-gray-700 dark:text-gray-200 hover:text-brand-primary">Sign in</Link>
            <Link
              to="/signup"
              className="bg-brand-primary text-white px-4 py-2 rounded-md hover:bg-brand-primary-light transition"
            >
              Get started
            </Link>
          </div>

          <div className="md:hidden flex items-center">
            <ThemeToggle />
            <button onClick={() => setOpen(!open)} className="p-2 ml-2">
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-white dark:bg-[#0F172A] border-t border-gray-200 dark:border-slate-800">
          <div className="px-4 py-4 space-y-2">
            <a href="#features" className="block">Features</a>
            <a href="#how-it-works" className="block">How It Works</a>
            <a href="#pricing" className="block">Pricing</a>
            <Link to="/login" className="block">Sign in</Link>
            <Link to="/register" className="block bg-brand-primary text-white text-center py-2 rounded-md">Get started</Link>
          </div>
        </div>
      )}
    </nav>
  );
}
