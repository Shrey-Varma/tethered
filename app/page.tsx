import { Navbar } from "./components/landing/Navbar";
import { Hero } from "./components/landing/Hero";
import { Features } from "./components/landing/Features";
import { Integrations } from "./components/landing/Integrations";
import { HowItWorks } from "./components/landing/HowItWorks";
import { CTA } from "./components/landing/CTA";
import { Footer } from "./components/landing/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-blue-500/30">
      <Navbar />
      <Hero />
      <Features />
      <Integrations />
      <HowItWorks />
      <CTA />
      <Footer />
    </div>
  );
}
