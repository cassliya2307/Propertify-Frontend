import Navbar from '../layout/Navbar.jsx';
import Footer from '../layout/Footer.jsx';
import Hero from '../hero/Hero.jsx';
import HeroPropertyCarousel from '../hero/HeroPropertyCarousel.jsx';
import StatsBar from '../stats/StatsBar.jsx';
import HowItWorks from '../how-it-works/HowItWorks.jsx';
import ProtectionGrid from '../protection/ProtectionGrid.jsx';
import VerificationSummary from '../verification-summary/VerificationSummary.jsx';
import Testimonials from '../testimonials/Testimonials.jsx';
import CtaBanner from '../cta/CtaBanner.jsx';

function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        
        <section className="container" style={{ marginTop: '-4rem', position: 'relative', zIndex: 10 }}>
          <HeroPropertyCarousel />
        </section>

        <StatsBar />
        <HowItWorks />

        <section className="split-section container">
          <VerificationSummary />
          <ProtectionGrid />
        </section>

        <Testimonials />
        <CtaBanner />
      </main>
      <Footer />
    </>
  );
}

export default HomePage;
