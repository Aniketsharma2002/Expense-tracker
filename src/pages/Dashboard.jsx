import { useState, useEffect } from "react";
import {
  DollarSign,
  Calendar,
  ArrowUpRight,
  Wallet
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";
import { Card, Spinner } from "../components/ui";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "../lib/utils";
import { api } from "../lib/api";
function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  color
}) {
  return <Card className="flex items-start gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{label}</p>
        <p className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{value}</p>
        {sub && <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{sub}</p>}
      </div>
    </Card>;
}
const RADIAN = Math.PI / 180;
function CustomPieLabel(props) {
  const { cx = 0, cy = 0, midAngle = 0, innerRadius = 0, outerRadius = 0, percent = 0 } = props;
  if (percent < 0.05) return null;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>;
}
export default function Dashboard() {
  const { currency } = useAppContext();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const now = /* @__PURE__ */ new Date();
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const date = /* @__PURE__ */ new Date();
        const data = await api.stats.summary({ year: date.getFullYear(), month: date.getMonth() + 1 });
        setStats(data);
      } catch (err) {
        console.error("Failed to load dashboard stats", err);
        setError("Unable to load dashboard data. Please restart the app.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);
  if (loading) {
    return <div className="flex-1 flex items-center justify-center">
        <Spinner className="w-8 h-8" />
      </div>;
  }
  if (error) {
    return <div className="flex-1 flex items-center justify-center p-6">
        <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-5 text-center text-sm text-red-700">
          {error}
        </div>
      </div>;
  }
  const fmt = (n) => formatCurrency(n, currency);
  const topCategory = stats?.byCategory?.[0];
  const monthLabel = now.toLocaleString("default", { month: "long", year: "numeric" });
  return <div className="flex-1 p-6 space-y-6 overflow-y-auto scrollbar-thin">
      {
    /* Header */
  }
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{monthLabel}</p>
      </div>

      {
    /* Summary Cards */
  }
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="This Month" value={fmt(stats?.monthly ?? 0)} icon={DollarSign} color="bg-indigo-500" sub="Monthly total" />
        <StatCard label="This Quarter" value={fmt(stats?.quarterly ?? 0)} icon={Calendar} color="bg-violet-500" sub="Quarterly total" />
        <StatCard label="This Year" value={fmt(stats?.yearly ?? 0)} icon={Wallet} color="bg-pink-500" sub="Yearly total" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {
    /* Pie Chart */
  }
        <Card className="lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">Spending by Category</h2>
          {stats?.byCategory?.filter((c) => c.total > 0).length === 0 ? <div className="flex items-center justify-center h-48 text-sm text-slate-400">No data yet</div> : <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
    data={stats?.byCategory?.filter((c) => c.total > 0)}
    dataKey="total"
    nameKey="name"
    cx="50%"
    cy="50%"
    outerRadius={90}
    labelLine={false}
    label={CustomPieLabel}
  >
                    {stats?.byCategory?.filter((c) => c.total > 0).map((entry) => <Cell key={entry.id} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(v) => fmt(Number(v ?? 0))} />
                </PieChart>
              </ResponsiveContainer>
              {
    /* Legend */
  }
              <div className="mt-3 space-y-1.5 max-h-36 overflow-y-auto scrollbar-thin">
                {stats?.byCategory?.filter((c) => c.total > 0).map((c) => <div key={c.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: c.color }} />
                      <span className="text-slate-600 dark:text-slate-400 truncate max-w-[100px]">{c.name}</span>
                    </div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{fmt(c.total)}</span>
                  </div>)}
              </div>
            </>}
        </Card>

        {
    /* Line Chart */
  }
        <Card className="lg:col-span-3">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">Monthly Trend (12 months)</h2>
          {stats?.monthlyTrend?.length === 0 ? <div className="flex items-center justify-center h-48 text-sm text-slate-400">No data yet</div> : <ResponsiveContainer width="100%" height={230}>
              <LineChart data={stats?.monthlyTrend} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${currency}${(v / 1e3).toFixed(0)}k`} width={45} />
                <Tooltip formatter={(v) => [fmt(Number(v ?? 0)), "Spent"]} />
                <Line type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 3, fill: "#6366f1" }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>}
        </Card>
      </div>

      {
    /* Top Spending */
  }
      {topCategory && topCategory.total > 0 && <Card>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${topCategory.color}20` }}>
                <ArrowUpRight className="w-5 h-5" style={{ color: topCategory.color }} />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Highest Spending This Month</p>
                <p className="font-bold text-slate-800 dark:text-slate-200">{topCategory.name}</p>
              </div>
            </div>
            <p className="text-lg font-bold text-slate-900 dark:text-white">{fmt(topCategory.total)}</p>
          </div>
        </Card>}
    </div>;
}
