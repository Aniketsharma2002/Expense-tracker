import { useState } from "react";
import {
  Moon,
  Sun,
  Download,
  RotateCcw,
  CheckCircle2
} from "lucide-react";
import { Card, Button, Select } from "../components/ui";
import { useAppContext } from "../context/AppContext";
import { api } from "../lib/api";
const CURRENCIES = [
  { label: "₹ Indian Rupee (INR)", value: "₹" },
  { label: "$ US Dollar (USD)", value: "$" },
  { label: "€ Euro (EUR)", value: "€" },
  { label: "£ British Pound (GBP)", value: "£" },
  { label: "¥ Japanese Yen (JPY)", value: "¥" }
];
export default function Settings() {
  const { settings, updateSetting, isDark } = useAppContext();
  const [backupMsg, setBackupMsg] = useState("");
  const flash = (msg) => {
    setBackupMsg(msg);
    setTimeout(() => setBackupMsg(""), 4e3);
  };
  const handleExportSQLite = async () => {
    try {
      const { blob, filename } = await api.backup.exportSQLite();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      flash(`Downloaded ${filename}`);
    } catch (error) {
      console.error(error);
      flash("Export failed.");
    }
  };
  const handleExportJSON = async () => {
    try {
      const { blob, filename } = await api.backup.exportJSON();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      flash(`Downloaded ${filename}`);
    } catch (error) {
      console.error(error);
      flash("Export failed.");
    }
  };
  const handleRestore = async () => {
    if (!confirm("This will overwrite your current database and restart the app. Continue?")) return;
    alert("Restore is not supported in REST mode yet.");
  };
  return <div className="flex-1 p-6 overflow-y-auto scrollbar-thin space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Preferences and data management</p>
      </div>

      {
    /* Appearance */
  }
      <Card className="space-y-5">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Appearance</h2>

        {
    /* Theme */
  }
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Theme</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Switch between light and dark mode</p>
          </div>
          <button
    id="theme-toggle"
    onClick={() => updateSetting("theme", isDark ? "light" : "dark")}
    className={`relative w-14 h-7 rounded-full transition-all duration-300 ${isDark ? "bg-indigo-600" : "bg-slate-200"}`}
  >
            <div className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all duration-300 flex items-center justify-center ${isDark ? "left-8" : "left-1"}`}>
              {isDark ? <Moon className="w-3 h-3 text-indigo-600" /> : <Sun className="w-3 h-3 text-amber-500" />}
            </div>
          </button>
        </div>

        {
    /* Currency */
  }
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Currency</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Symbol displayed throughout the app</p>
          </div>
          <div className="w-56">
            <Select
    id="currency-select"
    value={settings.currency}
    onChange={(e) => updateSetting("currency", e.target.value)}
  >
              {CURRENCIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </Select>
          </div>
        </div>
      </Card>

      {
    /* Data Management */
  }
      <Card className="space-y-4">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Data Management</h2>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Export Data</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Save the raw database file for backup</p>
            </div>
            <Button id="export-sqlite-btn" variant="secondary" size="sm" onClick={handleExportSQLite}>
              <Download className="w-3.5 h-3.5" /> Export data
            </Button>
          </div>

          <div className="h-px bg-slate-100 dark:bg-slate-700/50" />

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Export JSON</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Export all data as human-readable JSON</p>
            </div>
            <Button id="export-json-btn" variant="secondary" size="sm" onClick={handleExportJSON}>
              <Download className="w-3.5 h-3.5" /> Export .json
            </Button>
          </div>

          <div className="h-px bg-slate-100 dark:bg-slate-700/50" />

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Restore from Backup</p>
              <p className="text-xs text-red-400 dark:text-red-500 mt-0.5">⚠ This will overwrite current data and restart the app</p>
            </div>
            <Button id="restore-btn" variant="danger" size="sm" onClick={handleRestore}>
              <RotateCcw className="w-3.5 h-3.5" /> Restore
            </Button>
          </div>
        </div>

        {backupMsg && <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 mt-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{backupMsg}</span>
          </div>}
      </Card>

      {
    /* About */
  }
      <Card className="space-y-2">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">About</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500">Expense Manager — Local · Private · Offline</p>
        <p className="text-xs text-slate-400 dark:text-slate-500">Data is stored on your device. Nothing is sent to any server.</p>
      </Card>
    </div>;
}
