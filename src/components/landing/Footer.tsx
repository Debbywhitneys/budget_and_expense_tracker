

export default function Footer() {
  return (
    <footer className="bg-[#0F172A] text-gray-300 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid md:grid-cols-5 gap-8 mb-8">
        <div className="md:col-span-2">
          <div className="flex items-center mb-4">
            <div className="w-8 h-8 rounded-lg" style={{ background: 'linear-gradient(135deg,var(--brand-primary),var(--brand-primary-light))' }} />
            <span className="ml-3 text-xl font-bold text-white">BudgetTracker</span>
          </div>
          <p className="text-sm">Take control of your money and achieve your financial goals with our tools.</p>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4 text-sm">Product</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-white">Features</a></li>
            <li><a href="#" className="hover:text-white">Pricing</a></li>
            <li><a href="#" className="hover:text-white">Integrations</a></li>
            <li><a href="#" className="hover:text-white">Mobile App</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4 text-sm">Company</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-white">About Us</a></li>
            <li><a href="#" className="hover:text-white">Blog</a></li>
            <li><a href="#" className="hover:text-white">Careers</a></li>
            <li><a href="#" className="hover:text-white">Press</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4 text-sm">Support</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-white">Help Center</a></li>
            <li><a href="#" className="hover:text-white">Contact Us</a></li>
            <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-white">Terms of Service</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 pt-8 text-center text-sm">
        <p className="text-gray-400">© {new Date().getFullYear()} BudgetFlow, Inc. All rights reserved.</p>
      </div>
    </footer>
  );
}
