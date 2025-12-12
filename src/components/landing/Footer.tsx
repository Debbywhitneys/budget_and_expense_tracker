

export default function Footer() {
  return (
    <footer 
      className="py-12 px-4 sm:px-6 lg:px-8"
      style={{ backgroundColor: 'var(--color-primary)' }}
    >
      <div className="max-w-7xl mx-auto grid md:grid-cols-5 gap-8 mb-8">
        <div className="md:col-span-2">
          <div className="flex items-center mb-4">
            <div 
              className="w-8 h-8 rounded-lg" 
              style={{ 
                background: 'linear-gradient(135deg, var(--color-accent) 0%, var(--color-text-inverse) 100%)' 
              }} 
            />
            <span 
              className="ml-3 text-xl font-bold"
              style={{ color: 'var(--color-primary)' }}
            >
              BudgetTracker
            </span>
          </div>
          <p className="text-sm" style={{ color: 'var(--color-text-inverse)' }}>
            Take control of your money and achieve your financial goals with our tools.
          </p>
        </div>

        <div>
          <h4 
            className="font-semibold mb-4 text-sm"
            style={{ color: 'var(--color-text-inverse)' }}
          >
            Product
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <a 
                href="#features" 
                className="transition-colors"
                style={{ color: 'var(--color-text-inverse)' }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-inverse)'}
              >
                Features
              </a>
            </li>
            <li>
              <a 
                href="#contact" 
                className="transition-colors"
                style={{ color: 'var(--color-text-inverse)' }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-inverse)'}
              >
                Contact Us
              </a>
            </li>
            <li>
              <a 
                href="#" 
                className="transition-colors"
                style={{ color: 'var(--color-text-inverse)' }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-inverse)'}
              >
                Integrations
              </a>
            </li>
            <li>
              <a 
                href="#" 
                className="transition-colors"
                style={{ color: 'var(--color-text-inverse)' }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-inverse)'}
              >
                Mobile App
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 
            className="font-semibold mb-4 text-sm"
            style={{ color: 'var(--color-text-inverse)' }}
          >
            Company
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <a 
                href="#" 
                className="transition-colors"
                style={{ color: 'var(--color-text-inverse)' }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-inverse)'}
              >
                About Us
              </a>
            </li>
            <li>
              <a 
                href="#" 
                className="transition-colors"
                style={{ color: 'var(--color-text-inverse)' }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-inverse)'}
              >
                Blog
              </a>
            </li>
            <li>
              <a 
                href="#" 
                className="transition-colors"
                style={{ color: 'var(--color-text-inverse)' }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-inverse)'}
              >
                Careers
              </a>
            </li>
            <li>
              <a 
                href="#" 
                className="transition-colors"
                style={{ color: 'var(--color-text-inverse)' }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-inverse)'}
              >
                Press
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 
            className="font-semibold mb-4 text-sm"
            style={{ color: 'var(--color-text-inverse)' }}
          >
            Support
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <a 
                href="#contact" 
                className="transition-colors"
                style={{ color: 'var(--color-text-inverse)' }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-inverse)'}
              >
                Contact Us
              </a>
            </li>
            <li>
              <a 
                href="#" 
                className="transition-colors"
                style={{ color: 'var(--color-text-inverse)' }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-inverse)'}
              >
                Privacy Policy
              </a>
            </li>
            <li>
              <a 
                href="#" 
                className="transition-colors"
                style={{ color: 'var(--color-text-inverse)' }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-inverse)'}
              >
                Terms of Service
              </a>
            </li>
            <li>
              <a 
                href="#" 
                className="transition-colors"
                style={{ color: 'var(--color-text-inverse)' }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-inverse)'}
              >
                Help Center
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div 
        className="border-t pt-8 text-center text-sm"
        style={{ 
          borderColor: 'var(--color-accent)',
          color: 'var(--color-text-inverse)'
        }}
      >
        <p>© {new Date().getFullYear()} BudgetTracker, Inc. All rights reserved.</p>
      </div>
    </footer>
  );
}
