import { Camera, CreditCard, Globe, Zap, Users, Smartphone, PieChart, Target, Bell, Clock, Shield, FileText } from 'lucide-react';

const features = [
  { icon: Camera, title: 'Smart Receipt Scanning', description: 'Snap a photo or forward receipts to scan@budgetflow.com. AI captures details.' },
  { icon: CreditCard, title: 'Multi-Account Support', description: 'Connect many banks for automatic reconciliation.' },
  { icon: Globe, title: 'Global Payments', description: 'Reimburse anywhere, in local currency.' },
  { icon: Zap, title: 'Automated Reports', description: 'Submit, review, and approve expenses in seconds.' },
  { icon: Users, title: 'Group Expense Splitting', description: 'Split bills and track settlements.' },
  { icon: Smartphone, title: 'Mobile & Desktop Apps', description: 'Manage expenses on any device.' },
  { icon: PieChart, title: 'Advanced Analytics', description: 'Tailored reports and insights.' },
  { icon: Target, title: 'Financial Goals', description: 'Set and track savings goals.' },
  { icon: Bell, title: 'Smart Notifications', description: 'Budget alerts & reminders.' },
  { icon: Clock, title: 'Recurring Transactions', description: 'Automate recurring income & expenses.' },
  { icon: Shield, title: 'Bank-Level Security', description: 'Smart limits, approvals, and visibility.' },
  { icon: FileText, title: 'Export & Integrations', description: 'Integrates with QuickBooks, Xero and more.' },
];

export default function Features() {
  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto text-center mb-12">
        <h2 className="text-4xl font-bold mb-4 text-gray-900 dark:text-white">Everything you need</h2>
        <p className="text-lg text-gray-600 dark:text-gray-300">Powerful features that save time and reduce errors</p>
      </div>

      <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <div key={i} className="p-6 border border-gray-200 dark:border-slate-700 rounded-xl hover:shadow-lg transition">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-[--brand-light] rounded-lg flex items-center justify-center text-[--brand-primary]">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-gray-900 dark:text-white">{f.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{f.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
