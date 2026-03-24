import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import AdminPanel from "./components/AdminPanel";
import CartSidebar from "./components/CartSidebar";
import CheckoutPage from "./components/CheckoutPage";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";
import NavBar from "./components/NavBar";
import ProductCatalog from "./components/ProductCatalog";
import { useActor } from "./hooks/useActor";

const queryClient = new QueryClient();

export type View = "storefront" | "checkout" | "admin";

function AppContent() {
  const { actor } = useActor();
  const [view, setView] = useState<View>("storefront");
  const [cartOpen, setCartOpen] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (actor && !initialized) {
      actor
        .initialize()
        .then(() => setInitialized(true))
        .catch(() => setInitialized(true));
    }
  }, [actor, initialized]);

  return (
    <div className="min-h-screen flex flex-col bg-brand-canvas">
      <Header onCartClick={() => setCartOpen(true)} onViewChange={setView} />
      <NavBar currentView={view} onViewChange={setView} />

      <main className="flex-1">
        {view === "storefront" && (
          <>
            <Hero />
            <ProductCatalog onCartOpen={() => setCartOpen(true)} />
          </>
        )}
        {view === "checkout" && (
          <CheckoutPage onBack={() => setView("storefront")} />
        )}
        {view === "admin" && <AdminPanel />}
      </main>

      <Footer onViewChange={setView} />

      <CartSidebar
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setView("checkout");
        }}
      />

      <Toaster position="top-right" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
