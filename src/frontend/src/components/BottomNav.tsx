import { Camera, Search, ShieldCheck } from "lucide-react";
import type { Tab } from "../App";

interface BottomNavProps {
  currentTab: Tab;
  onTabChange: (tab: Tab) => void;
  isAdminLoggedIn: boolean;
}

const navItems: { id: Tab; label: string; Icon: React.ElementType }[] = [
  { id: "search", label: "Search", Icon: Search },
  { id: "photo", label: "Photo Search", Icon: Camera },
  { id: "admin", label: "Admin", Icon: ShieldCheck },
];

export default function BottomNav({
  currentTab,
  onTabChange,
  isAdminLoggedIn,
}: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-[#1A1A1A] z-50 border-t border-[#2D2D2D]">
      <div className="flex">
        {navItems.map(({ id, label, Icon }) => {
          const isActive = currentTab === id;
          const showBadge = id === "admin" && isAdminLoggedIn;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className="flex-1 flex flex-col items-center justify-center pt-1 pb-2 relative min-h-[56px] transition-colors"
              data-ocid={`nav.${id}_tab`}
            >
              {isActive && (
                <span className="absolute top-0 left-0 right-0 h-[2px] bg-[#FFD700] rounded-b" />
              )}
              <Icon
                size={22}
                className={isActive ? "text-[#FFD700]" : "text-[#B8BDC6]"}
                strokeWidth={isActive ? 2.5 : 1.5}
              />
              <span
                className={`text-[10px] mt-1 font-semibold tracking-wide uppercase ${
                  isActive ? "text-[#FFD700]" : "text-[#B8BDC6]"
                }`}
              >
                {label}
              </span>
              {showBadge && (
                <span className="absolute top-1.5 right-[calc(50%-20px)] w-2 h-2 bg-[#FFD700] rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
