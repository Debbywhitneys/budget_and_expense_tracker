import { Star } from 'lucide-react';

const testimonials = [
  { text: "BudgetTracker has a really easy user interface...", author: "Sarah M.", role: "Finance Manager" },
  { text: "It's quick and easy to use as a user trying to get reimbursed.", author: "David K.", role: "Sales Director" },
  { text: "I love the fact that I can quickly scan my receipts.", author: "Jennifer L.", role: "Consultant" },
];

export default function Testimonials() {
  return (
    <section 
      id="testimonials" 
      className="py-20 px-4 sm:px-6 lg:px-8"
      style={{ backgroundColor: 'var(--color-surface)' }}
    >
      <div className="max-w-7xl mx-auto text-center mb-12">
        <h2 
          className="text-4xl font-bold mb-4"
          style={{ color: 'var(--color-text-primary)' }}
        >
          What our users say
        </h2>
        <p 
          className="text-xl"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Trusted by thousands of individuals and businesses
        </p>
      </div>

      <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {testimonials.map((t, i) => (
          <div 
            key={i} 
            className="p-6 rounded-lg border shadow-sm transition hover:shadow-lg"
            style={{
              backgroundColor: 'var(--color-surface-primary)',
              borderColor: 'var(--color-border-subtle)'
            }}
          >
            <div className="flex items-center mb-4">
              <Star className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
              <Star className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
              <Star className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
              <Star className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
              <Star className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
            </div>
            <p 
              className="mb-4"
              style={{ color: 'var(--color-text-muted)' }}
            >
              {t.text}
            </p>
            <div 
              className="border-t pt-4"
              style={{ borderColor: 'var(--color-border-subtle)' }}
            >
              <div 
                className="font-semibold"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {t.author}
              </div>
              <div 
                className="text-sm"
                style={{ color: 'var(--color-text-muted)' }}
              >
                {t.role}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
