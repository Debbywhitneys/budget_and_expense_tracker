
import { Sun } from 'lucide-react';

// Light mode only - theme toggle can be removed if not needed
export default function ThemeToggle() {
  return (
    <button
      aria-label="Light mode only"
      className="p-2 rounded-md border border-gray-300 hover:bg-gray-100 opacity-50 cursor-not-allowed"
      disabled
    >
      <Sun className="w-5 h-5 text-brand-primary" />
    </button>
  );
}
