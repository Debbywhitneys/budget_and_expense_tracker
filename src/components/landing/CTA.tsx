
export default function CTA() {
  return (
    <section
      className="py-20 px-4 sm:px-6 lg:px-8 
                 bg-linear-to-r from-brand-primary to-brand-primaryLight"
    >
      <div className="max-w-4xl mx-auto text-center text-[#007AFF]">
        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          Make your money go further with BudgetFlow
        </h2>

        <p className="text-lg mb-8 ">
          Join thousands using BudgetFlow's time-saving spend management tools
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
          <input
            className="px-6 py-3 rounded-md text-gray-900 max-w-md focus:outline-none"
            placeholder="Enter your email or phone number"
          />
          <button className="bg-white text-brand-primary px-8 py-3 rounded-md font-semibold">
            Get started
          </button>
        </div>

        <p className="text-sm text-white/80">Or get started with Google or Apple</p>
      </div>
    </section>
  );
}
