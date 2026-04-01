interface HeaderProps {
  isAdminLoggedIn: boolean;
  onLogout: () => void;
}

export default function Header({ isAdminLoggedIn, onLogout }: HeaderProps) {
  return (
    <header
      className="sticky top-0 z-50 bg-[#1A1A1A] shadow-lg"
      data-ocid="app.section"
    >
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <img
            src="/assets/generated/trikuta-logo-transparent.dim_80x80.png"
            alt="Trikuta Metals Logo"
            className="w-10 h-10 rounded object-contain"
          />
          <div>
            <div className="text-[#FFD700] font-bold text-sm tracking-widest uppercase leading-tight">
              Trikuta Metals
            </div>
            <div className="text-[#B8BDC6] text-[10px] tracking-wider uppercase">
              PDI Parts Portal
            </div>
          </div>
        </div>

        {isAdminLoggedIn && (
          <div className="flex items-center gap-2">
            <span className="bg-[#FFD700] text-[#1A1A1A] text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wide">
              Admin
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="text-[#B8BDC6] text-xs hover:text-[#FFD700] transition-colors px-2 py-1"
              data-ocid="admin.logout_button"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
