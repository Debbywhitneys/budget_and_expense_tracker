
const stats = [
  { value: '48+', label: 'Hours saved per month' },
  { value: '90%', label: 'Faster reconciliation' },
  { value: '30%', label: 'Reduced spending' },
  { value: '50%', label: 'Faster reimbursements' },
];

export default function Stats() {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg--(--brand-light)]
 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        {stats.map((s) => (
          <div key={s.label}>
            <div className="text-4xl md:text-5xl font-bold text-brand-primary dark:text-brand-primary">{s.value}</div>
            <div className="text-gray-600 dark:text-gray-300">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
