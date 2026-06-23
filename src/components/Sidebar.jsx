import {
  LayoutDashboard,
  PlusCircle,
  TableProperties,
  BarChart3,
  Tag,
  Settings,
  Wallet,
  ChevronRight,
  LogOut
} from "lucide-react";
import { cn } from "../lib/utils";
import { useAppContext } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "add-expense", label: "Add Expense", icon: PlusCircle },
  { id: "ledger", label: "Ledger", icon: TableProperties },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "categories", label: "Categories", icon: Tag },
  { id: "settings", label: "Settings", icon: Settings }
];
export function Sidebar({ current, onChange }) {
  const { currency } = useAppContext();
  const { logout } = useAuth();
  return <aside className="w-60 flex-shrink-0 h-screen sticky top-0 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 flex flex-col">

      {
    /* Logo */
  }
      <div className="px-5 pt-6 pb-5 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-indigo-900">
          <Wallet className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-slate-900 dark:text-white text-sm leading-tight">Expense</p>
          <p className="font-bold text-indigo-500 text-sm leading-tight">Manager</p>
        </div>
      </div>

      {
    /* Currency badge */
  }
      <div className="px-4 mb-3">
        <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
          Currency: {currency}
        </span>
      </div>

      {
    /* Nav items */
  }
      <nav className="flex-1 px-3 space-y-0.5">
        {NAV_ITEMS.map((item) => {
    const Icon = item.icon;
    const active = current === item.id;
    return <button
      key={item.id}
      id={`nav-${item.id}`}
      onClick={() => onChange(item.id)}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group",
        active ? "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300" : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200"
      )}
    >
              <Icon
      className={cn(
        "w-4 h-4 flex-shrink-0",
        active ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300"
      )}
    />
              <span className="flex-1 text-left">{item.label}</span>
              {active && <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />}
            </button>;
  })}
      </nav>

      {
    /* Logout */
  }
      <div className="px-3 pb-3">
        <button
    onClick={logout}
    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all duration-150"
  >
          <LogOut className="w-4 h-4" />
          <span className="flex-1 text-left">Logout</span>
        </button>
      </div>

      {
    /* Footer */
  }
      <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800">
        <p className="text-xs text-slate-400 dark:text-slate-600">
          Local · Private · Offline
        </p>
      </div>
    </aside>;
}
