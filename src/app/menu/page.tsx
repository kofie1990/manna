import Navigation from "@/components/Navigation";
import MenuGrid from "@/components/MenuGrid";

export const metadata = {
  title: "Menu | Manna Beach Resort",
  description: "Browse our curated menus and place your order directly from your cabana, suite, or beach chair.",
};

export default function MenuPage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      {/* Page Header */}
      <section className="pt-24 pb-6 px-5 md:px-8 container mx-auto">
        <div className="max-w-xl pt-4">
          <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-3">Manna Beach Resort</p>
          <h1 className="text-4xl md:text-6xl font-serif leading-tight mb-4">
            Our Menu
          </h1>
          <p className="text-base opacity-60 font-light max-w-sm leading-relaxed">
            Order directly to your location on the resort. Add items to your cart and checkout seamlessly.
          </p>
        </div>
      </section>

      {/* Sticky category bar spacer + Menu */}
      <section className="px-5 md:px-8 container mx-auto pb-24">
        <MenuGrid />
      </section>
    </main>
  );
}
