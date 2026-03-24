import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Facebook, Instagram, Mail, Twitter, Youtube } from "lucide-react";
import type { View } from "../App";

interface FooterProps {
  onViewChange: (view: View) => void;
}

const SOCIAL_LINKS = [
  { Icon: Facebook, label: "Facebook", href: "https://facebook.com" },
  { Icon: Twitter, label: "Twitter", href: "https://twitter.com" },
  { Icon: Instagram, label: "Instagram", href: "https://instagram.com" },
  { Icon: Youtube, label: "YouTube", href: "https://youtube.com" },
];

export default function Footer({ onViewChange }: FooterProps) {
  const year = new Date().getFullYear();
  const utmUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;

  return (
    <footer className="bg-brand-navy text-white mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <p className="text-xl font-bold mb-2">
              Trend<span className="text-brand-teal-bright">Mart</span>
            </p>
            <p className="text-white/60 text-sm leading-relaxed">
              Your one-stop destination for trending products across tech,
              fashion, and lifestyle.
            </p>
            <div className="flex gap-3 mt-4">
              {SOCIAL_LINKS.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-brand-teal-bright/30 transition-colors"
                >
                  <Icon className="h-4 w-4 text-white/70" />
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-white/50 mb-3">
              Shop
            </p>
            <ul className="space-y-2">
              {["New Arrivals", "Best Sellers", "Sale", "All Products"].map(
                (item) => (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => onViewChange("storefront")}
                      data-ocid="footer.link"
                      className="text-sm text-white/70 hover:text-white transition-colors"
                    >
                      {item}
                    </button>
                  </li>
                ),
              )}
            </ul>
          </div>

          {/* Help */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-white/50 mb-3">
              Help
            </p>
            <ul className="space-y-2">
              {["FAQ", "Shipping", "Returns", "Contact Us"].map((item) => (
                <li key={item}>
                  <span className="text-sm text-white/70 cursor-default">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-white/50 mb-3">
              Newsletter
            </p>
            <p className="text-sm text-white/60 mb-3">
              Get the latest deals and updates.
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="your@email.com"
                data-ocid="footer.input"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 text-sm h-8"
              />
              <Button
                type="button"
                size="sm"
                className="bg-brand-teal-bright hover:bg-brand-teal text-white h-8 px-3"
                data-ocid="footer.button"
              >
                <Mail className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-white/40 text-xs">
            © {year}. Built with ❤️ using{" "}
            <a
              href={utmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-teal-bright hover:underline"
            >
              caffeine.ai
            </a>
          </p>
          <div className="flex gap-4">
            {["Privacy Policy", "Terms", "Cookies"].map((item) => (
              <span key={item} className="text-white/40 text-xs">
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
