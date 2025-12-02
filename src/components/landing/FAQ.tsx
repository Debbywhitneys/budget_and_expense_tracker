

const faqs = [
  { q: 'What is BudgetFlow?', a: 'BudgetFlow is an all-in-one expense management platform.' },
  { q: 'How much does BudgetFlow cost?', a: 'Individuals: free. Companies: tiered pricing.' },
  { q: 'How do I get started?', a: 'Sign up and start uploading receipts — setup takes minutes.' },
];

export default function FAQ() {
  return (
    <section className="py-20 bg-[--brand-light] dark:bg-slate-900">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white">Frequently asked questions</h2>
        </div>

        <div className="space-y-6">
          {faqs.map((f, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-gray-200 dark:border-slate-700">
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">{f.q}</h3>
              <p className="text-gray-600 dark:text-gray-300">{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
