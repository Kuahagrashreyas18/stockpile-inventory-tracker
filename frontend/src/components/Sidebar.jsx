import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Truck,
  Boxes,
  LogOut,
  AlertTriangle,
  Building2,
  BarChart3,
  Users as UsersIcon,
  Settings as SettingsIcon,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/inventory", label: "Inventory", icon: Package },
  { to: "/shipments", label: "Shipments", icon: Truck },
  { to: "/alerts", label: "Alerts", icon: AlertTriangle },
  { to: "/warehouses", label: "Warehouses", icon: Building2 },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/users", label: "Users", icon: UsersIcon, adminOnly: true },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];

export default function Sidebar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const visibleNavItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-2.5 px-6 py-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-600 text-white">
          <Boxes size={18} strokeWidth={2.25} />
        </div>
        <span className="text-[15px] font-semibold tracking-tight text-slate-900">
          Stockpile
        </span>
      </div>

      <nav className="flex flex-col gap-1 px-3">
        {visibleNavItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-accent-50 text-accent-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
              ].join(" ")
            }
          >
            <Icon size={17} strokeWidth={2} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto border-t border-slate-100 px-4 py-4">
        <div className="mb-2 flex items-center justify-between rounded-lg px-2 py-1.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900">{user?.username}</p>
            <span
              className={[
                "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
                user?.role === "ADMIN"
                  ? "bg-accent-50 text-accent-700"
                  : "bg-slate-100 text-slate-600",
              ].join(" ")}
            >
              {user?.role === "ADMIN" ? "Admin" : "Viewer"}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Logout"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-700"
          >
            <LogOut size={16} />
          </button>
        </div>
        <div className="px-2 text-xs text-slate-400">
          Inventory &amp; Shipment Tracking
        </div>
      </div>
    </aside>
  );
}
