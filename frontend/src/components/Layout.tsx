import { NavLink, Outlet } from "react-router-dom";
import { useTheme } from "../hooks/useTheme";

const links = [
  { to: "/", label: "Overview" },
  { to: "/trades", label: "Trades" },
  { to: "/strategies", label: "Strategies" },
];

function SunIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export default function Layout() {
  const { theme, toggle } = useTheme();

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 bg-panel flex flex-col border-r border-edge">
        <div className="px-5 pt-6 pb-5">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
              <span className="text-accent font-bold text-xs tracking-tight">OC</span>
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-t1">
                OpenClaw
              </h1>
              <p className="text-[10px] text-t5 tracking-widest uppercase">
                Trading
              </p>
            </div>
          </div>
        </div>

        <div className="mx-5 h-px bg-gradient-to-r from-edge via-accent/20 to-transparent" />

        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-md text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? "bg-accent/8 text-accent"
                    : "text-t4 hover:text-t2 hover:bg-tint"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-5 py-4 border-t border-edge">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gain opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-gain" />
              </span>
              <span className="text-[11px] text-t5 tracking-wide">live</span>
            </div>
            <button
              onClick={toggle}
              className="p-1.5 rounded-md text-t4 hover:text-t2 hover:bg-tint transition-colors"
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
