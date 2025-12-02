import { Play, Star } from 'lucide-react';

export default function Hero() {
  return (
    <section className="pt-28 pb-16 px-4 sm:px-6 lg:px-8" style={{ background: 'linear-gradient(180deg,var(--brand-light),#ffffff 60%)' }}>
      <div className="max-w-7xl mx-auto text-center">
        <div className="max-w-3xl mx-auto mb-10">
          <div className="flex items-center justify-center gap-1 mb-6">
            {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 text-yellow-400" />)}
            <span className="ml-2 text-sm text-gray-600 dark:text-gray-300">4.5 (4,889 reviews)</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-gray-900 dark:text-[#007AFF]">
            Track your Money & Expenses & save for your future No more wasting
          </h1>

          <p className="text-xl dark:text-[#007AFF] dark:dark:text-[#007AFF] mb-8">
            Automatically create, submit, approve, and reimburse expenses. Track budgets, split bills, and achieve your financial goals — all in one powerful platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-4">
            <input
              aria-label="email"
              type="email"
              placeholder="Enter your email or phone number"
              className="px-6 py-3 border border-gray-300 dark:border-slate-700 rounded-md text-base max-w-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
            />
            <button className="bg-brand-primary text-white px-8 py-3 rounded-md font-semibold hover:bg-brand-primary-light transition">
              Get started
            </button>
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400">Or get started with Google or Apple</p>
        </div>

        <div className="relative max-w-5xl mx-auto">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl border border-gray-200 dark:border-slate-700 p-8">
            <div className="aspect-video bg-linear-to-br from-(--brand-light)] to-(--brand-primary)] rounded-lg flex items-center justify-center">
              <button className="w-20 h-20 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-105 transition">
                <Play className="w-8 h-8 text-brand-primary" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
