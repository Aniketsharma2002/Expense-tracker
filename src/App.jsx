import { useState } from "react";
import { AppProvider } from "./context/AppContext";
import { useAuth } from "./context/AuthContext";
import { Sidebar } from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import AddExpense from "./pages/AddExpense";
import Ledger from "./pages/Ledger";
import Reports from "./pages/Reports";
import Categories from "./pages/Categories";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
function AppShell() {
  const [page, setPage] = useState("dashboard");
  const content = {
    dashboard: <Dashboard />,
    "add-expense": <AddExpense />,
    ledger: <Ledger />,
    reports: <Reports />,
    categories: <Categories />,
    settings: <Settings />
  }[page];
  return <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar current={page} onChange={setPage} />
      <main className="flex-1 flex flex-col overflow-hidden">
        {content}
      </main>
    </div>;
}
function AppContent() {
  const { user } = useAuth();
  const [showSignup, setShowSignup] = useState(false);
  const authScreen = showSignup ? <Signup onSwitch={() => setShowSignup(false)} /> : <Login onSwitch={() => setShowSignup(true)} />;
  return <div>
      {user ? <AppProvider>
          <AppShell />
        </AppProvider> : authScreen}
    </div>;
}
export default function App() {
  return <AppContent />;
}
