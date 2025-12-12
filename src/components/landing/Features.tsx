import { PieChart, Users, FileText, Bell, DollarSign, Smartphone } from 'lucide-react';

const FeaturesSection: React.FC = () => {
  const features = [
    { icon: <PieChart className="w-6 h-6" />, title: 'Smart Budgeting', description: 'Set budgets, track expenses, and get AI-powered insights to optimize your spending habits.' },
    { icon: <Users className="w-6 h-6" />, title: 'Group Finance', description: 'Manage shared expenses, split bills, and collaborate with family or roommates seamlessly.' },
    { icon: <FileText className="w-6 h-6" />, title: 'Detailed Reports', description: 'Get comprehensive financial reports with charts, trends, and actionable insights at your fingertips.' },
    { icon: <Bell className="w-6 h-6" />, title: 'Smart Alerts', description: 'Never miss a payment with intelligent reminders, budget warnings, and real-time notifications.' },
    { icon: <DollarSign className="w-6 h-6" />, title: 'Bank Level Security', description: '256-bit encryption, two-factor authentication, and bank-level security to protect your data.' },
    { icon: <Smartphone className="w-6 h-6" />, title: 'Multi-Platform', description: 'Access your finances from anywhere—web, iOS, Android. Your data syncs automatically across devices.' }
  ];

  return (
    <section className="py-24 bg-white" id="features">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-blue-600 font-semibold text-xs uppercase tracking-wider">Features</span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-4 mb-5">Everything You Need to Manage Your Money</h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">Powerful tools designed for everyone. Take control of your financial life.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div key={index} className="p-8 rounded-2xl bg-gray-50 hover:bg-white border border-gray-100 hover:border-blue-200 hover:shadow-xl transition-all duration-300">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white mb-5 shadow-lg shadow-blue-200">{feature.icon}</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed text-sm">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;