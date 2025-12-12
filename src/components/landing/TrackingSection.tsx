import React from 'react';
import { Check } from 'lucide-react';

const TrackingSection: React.FC = () => (
  <section className="py-24 bg-gradient-to-b from-white to-gray-50">
    <div className="max-w-7xl mx-auto px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div className="order-2 lg:order-1">
          <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-3xl h-[450px] flex items-center justify-center shadow-2xl border border-gray-200">
            <div className="text-center">
              <div className="w-24 h-24 bg-blue-600 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-xl">
                <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <p className="text-blue-700 font-semibold">Transaction Tracking Interface</p>
            </div>
          </div>
        </div>
        <div className="order-1 lg:order-2">
          <span className="text-blue-600 font-semibold text-xs uppercase tracking-wider">Tracking</span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-4 mb-6 leading-tight">Track Every Dollar with Ease</h2>
          <p className="text-gray-600 mb-8 leading-relaxed text-lg">Never lose sight of where your money goes. Our intuitive transaction tracking makes it simple to categorize and monitor all your expenses in real-time.</p>
          <div className="space-y-4">
            {['Automated transaction categorization', 'Custom categories and tags', 'Recurring expense detection'].map((item, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mt-0.5">
                  <Check className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-gray-700 text-sm leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default TrackingSection;