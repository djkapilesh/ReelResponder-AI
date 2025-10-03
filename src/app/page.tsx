import Header from "@/components/header";
import Footer from "@/components/footer";
import ReelsDashboard from "@/components/reels-dashboard";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 container mx-auto py-8 px-4">
        <ReelsDashboard />
      </main>
      <Footer />
    </div>
  );
}
