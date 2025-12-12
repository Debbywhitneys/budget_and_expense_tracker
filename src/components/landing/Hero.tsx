import { Play } from 'lucide-react';
import { Link } from 'react-router-dom';

const HeroSection: React.FC = () => (
  <section className="relative bg-gradient-to-b from-blue-50 via-white to-white pt-20 pb-32">
    <div className="max-w-7xl mx-auto px-6 lg:px-8">
      <div className="text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium mb-8">
          <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse"></span>
          World Number 1 Finance App 
        </div>
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight tracking-tight">
          Take Control of Your Finances
        </h1>
        <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
          Track, manage, analyze, and collaborate with others—all in one powerful platform
        </p>
        <div className="flex items-center justify-center gap-4 mb-14">
          <Link to="/signup" className="px-7 py-3.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium text-sm flex items-center gap-2 shadow-lg shadow-blue-200">
            Get Started
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
          <button className="px-7 py-3.5 bg-white text-gray-700 rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all font-medium text-sm flex items-center gap-2.5">
            <div className="w-7 h-7 bg-blue-50 rounded-full flex items-center justify-center">
              <Play className="w-3.5 h-3.5 text-blue-600 fill-blue-600 ml-0.5" />
            </div>
            Sign in
          </button>
        </div>
        <div className="flex items-center justify-center gap-16 mb-6">
          <div>
            <p className="text-4xl font-bold text-gray-900 mb-1">50K+</p>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Active Users</p>
          </div>
          <div className="w-px h-14 bg-gray-200"></div>
          <div>
            <p className="text-4xl font-bold text-gray-900 mb-1">$2.5M+</p>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Money Tracked</p>
          </div>
          <div className="w-px h-14 bg-gray-200"></div>
          <div>
            <p className="text-4xl font-bold text-gray-900 mb-1">4.8/5</p>
            <p className="text-xs text-gray-500 uppercase tracking-wide">User Rating</p>
          </div>
        </div>
      </div>
    </div>
    <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent"></div>
  </section>
);

export default HeroSection;