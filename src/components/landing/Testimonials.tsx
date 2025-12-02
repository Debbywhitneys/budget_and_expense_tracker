import { Star } from 'lucide-react';

const testimonials = [
  { text: "BudgetFlow has a really easy user interface...", author: "Sarah M.", role: "Finance Manager" },
  { text: "It's quick and easy to use as a user trying to get reimbursed.", author: "David K.", role: "Sales Director" },
  { text: "I love the fact that I can quickly scan my receipts.", author: "Jennifer L.", role: "Consultant" },
];

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">What our users say</h2>
        <p className="text-xl text-gray-600 dark:text-gray-300">Trusted by thousands of individuals and businesses</p>
      </div>

      <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {testimonials.map((t, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-gray-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center mb-4">
              <Star className="w-5 h-5 text-yellow-400" />
              <Star className="w-5 h-5 text-yellow-400" />
              <Star className="w-5 h-5 text-yellow-400" />
              <Star className="w-5 h-5 text-yellow-400" />
              <Star className="w-5 h-5 text-yellow-400" />
            </div>
            <p className="text-gray-700 dark:text-gray-300 mb-4">{t.text}</p>
            <div className="border-t border-gray-100 dark:border-slate-700 pt-4">
              <div className="font-semibold text-gray-900 dark:text-white">{t.author}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">{t.role}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
