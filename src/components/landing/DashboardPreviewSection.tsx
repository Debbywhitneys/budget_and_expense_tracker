import { PieChart } from 'lucide-react';

const DashboardPreviewSection: React.FC = () => (
  <section className="py-8 bg-white">
    <div className="max-w-6xl mx-auto px-6 lg:px-8">
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl shadow-2xl border border-indigo-100 p-8 min-h-[400px] flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-indigo-600 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-lg">
            <PieChart className="w-10 h-10 text-white" />
          </div>
          <p className="text-indigo-700 font-semibold text-lg mb-2">Dashboard Preview</p>
          <a href="#" className="text-sm text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1.5 font-medium">
            Experience Finance Differently
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  </section>
);

export default DashboardPreviewSection;
