import HeroSection from '../../components/landing/Hero';
import FeaturesSection from '../../components/landing/Features';
import Testimonials from '../../components/landing/Testimonials';
import CTASection from '../../components/landing/CTA';
import Footer from '../../components/landing/Footer';
import Header from '../../components/landing/Header';
import CollaborationSection from '../../components/landing/CollaborationSection';
import DashboardPreviewSection from '../../components/landing/DashboardPreviewSection';
import TrackingSection from '../../components/landing/TrackingSection';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <HeroSection />
        <FeaturesSection />
        <TrackingSection />
        <DashboardPreviewSection />
        <CollaborationSection />
        <Testimonials />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}