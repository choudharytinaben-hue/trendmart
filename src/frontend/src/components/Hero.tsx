import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";

export default function Hero() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-white rounded-2xl shadow-card overflow-hidden relative">
        <div className="flex flex-col md:flex-row items-center min-h-[280px] md:min-h-[320px]">
          {/* Left text */}
          <motion.div
            className="flex-1 p-8 md:p-12 z-10"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-brand-teal text-xs font-bold uppercase tracking-widest mb-2">
              New Season Collection
            </p>
            <h1 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight uppercase mb-4">
              Discover
              <br />
              <span className="text-brand-teal">Trending</span>
              <br />
              Styles
            </h1>
            <p className="text-muted-foreground text-sm mb-6 max-w-xs">
              Shop the latest trends across tech, fashion, and lifestyle. Free
              shipping on orders over $50.
            </p>
            <Button className="bg-brand-teal hover:bg-brand-teal/90 text-white uppercase text-xs tracking-widest font-bold px-6 py-2.5 rounded-lg">
              Shop Now <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </motion.div>

          {/* Right image area */}
          <motion.div
            className="flex-shrink-0 w-full md:w-1/2 h-48 md:h-[320px] relative overflow-hidden"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-brand-canvas via-brand-teal/10 to-brand-teal/20" />
            <img
              src="/assets/generated/hero-banner.dim_600x320.jpg"
              alt="Trending fashion collection"
              className="w-full h-full object-cover object-center"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
            {/* Decorative circles */}
            <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full ${i === 0 ? "bg-brand-teal" : "bg-border"}`}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
