import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import FeaturedMenu from "@/components/FeaturedMenu";

export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--background)]">
      <Navigation />
      <Hero />
      <FeaturedMenu />
    </main>
  );
}
