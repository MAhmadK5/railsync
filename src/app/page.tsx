import Header from "@/components/Header";
import Hero from "@/components/Hero";
import BookingSection from "@/components/BookingSection";
import NetworkSections from "@/components/NetworkSections";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#020604] text-zinc-100 selection:bg-emerald-500 selection:text-[#020604]">
      <Header />
      <Hero />
       <NetworkSections />
      <BookingSection />
      <Footer />
    </div>
  );
}