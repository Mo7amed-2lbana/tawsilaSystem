import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Reports from "@/components/sections/Reports"

export default function Home() {
  return (
    <main>
      {/* Home Section  */}
      <Header />

      {/* Reports Section */}
      <Reports />

      {/* Footer Section */}
      <Footer />
    </main>
  );
}