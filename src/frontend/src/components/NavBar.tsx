import { ChevronDown } from "lucide-react";
import type { View } from "../App";

interface NavBarProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

export default function NavBar({ currentView, onViewChange }: NavBarProps) {
  const navItems: { label: string; view?: View }[] = [
    { label: "HOME", view: "storefront" },
    { label: "SHOP", view: "storefront" },
    { label: "CATEGORIES" },
    { label: "NEW ARRIVALS", view: "storefront" },
    { label: "ADMIN", view: "admin" },
    { label: "HELP" },
  ];

  return (
    <nav className="bg-brand-navy text-white" aria-label="Main navigation">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ul className="flex items-center gap-0 overflow-x-auto">
          {navItems.map((item) => (
            <li key={item.label}>
              <button
                type="button"
                onClick={() => item.view && onViewChange(item.view)}
                data-ocid={`nav.${item.label.toLowerCase().replace(/ /g, "_")}.link`}
                className={`flex items-center gap-1 px-4 py-3 text-xs font-semibold tracking-widest uppercase transition-colors whitespace-nowrap
                  ${
                    item.view && currentView === item.view
                      ? "text-brand-teal-bright border-b-2 border-brand-teal-bright"
                      : "text-white/80 hover:text-white border-b-2 border-transparent hover:border-white/30"
                  }`}
              >
                {item.label}
                {item.label === "CATEGORIES" && (
                  <ChevronDown className="h-3 w-3" />
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
