import { ChevronRight } from 'lucide-react';

const steps = [
  { number: 1, title: 'Upload receipts', text: 'Snap a photo, drag-and-drop, or forward receipts.' },
  { number: 2, title: 'Automatic categorization', text: 'AI generates reports and tags.' },
  { number: 3, title: 'Get reimbursed', text: 'Approved expenses are paid quickly.' },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 bg-[--brand-light] dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <h2 className="text-4xl font-bold mb-4 text-gray-900 dark:text-white">Simple to Start</h2>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-12">Get up and running in minutes.</p>

        <div className="grid md:grid-cols-3 gap-12">
          {steps.map((s) => (
            <div key={s.number} className="text-center">
              <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: 'var(--brand-primary)' }}>
                <span className="text-white font-bold text-xl">{s.number}</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{s.title}</h3>
              <p className="text-gray-600 dark:text-gray-300">{s.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-12">
          <a className="inline-flex items-center text-(--brand-primary)] font-semibold">
            See it in action
            <ChevronRight className="w-5 h-5 ml-2" />
          </a>
        </div>
      </div>
    </section>
  );
}
