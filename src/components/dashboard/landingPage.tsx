import Navbar from '../landing/Navbar';
import Hero from '../landing/Hero';
import Stats from '../landing/Stats';
import Features from '../landing/Features';
import HowItWorks from '../landing/HowItWorks';
import Testimonials from '../landing/Testimonials';
import FAQ from '../landing/FAQ';
import CTA from '../landing/CTA';
import Footer from '../landing/Footer';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#0F172A]">
      <Navbar />
      <main>
        <Hero />
        <Stats />
        <Features />
        <HowItWorks />
        <Testimonials />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
