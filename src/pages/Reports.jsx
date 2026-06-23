import { useState, useEffect } from "react";
import { TrendingDown } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";
import { Card, Select, Label, Spinner } from "../components/ui";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "../lib/utils";
import { api } from "../lib/api";
export default function Reports() {
  const { currency } = useAppContext();
  const [period, setPeriod] = useState("monthly");
  const [year, setYear] = useState((/* @__PURE__ */ new Date()).getFullYear());
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api.stats.summary({ year, month: (/* @__PURE__ */ new Date()).getMonth() + 1 });
        setStats(data);
      } catch (err) {
        console.error("Failed to load reports stats", err);
        setError("Unable to load reports data. Please restart the app.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [year]);
  const fmt = (n) => formatCurrency(n, currency);
  if (error) {
    return <div className="flex-1 flex items-center justify-center p-6">
        <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-5 text-center text-sm text-red-700">
          {error}
        </div>
      </div>;
  }
  const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
  const periodLabel = { monthly: "This Month", quarterly: "This Quarter", "half-yearly": "Last 6 Months" }[period];
  const periodValue = period === "monthly" ? stats?.monthly : period === "quarterly" ? stats?.quarterly : void 0;
  const halfYearlyTotal = stats?.monthlyTrend?.slice(-6).reduce((s, m) => s + m.total, 0) ?? 0;
  const displayValue = period === "half-yearly" ? halfYearlyTotal : periodValue;
  const barData = period === "monthly" ? (stats?.byCategory?.filter((c) => c.total > 0) ?? []).map((c) => ({ name: c.name, total: c.total, color: c.color })) : period === "quarterly" ? (stats?.byCategory?.filter((c) => c.total > 0) ?? []).map((c) => ({ name: c.name, total: c.total, color: c.color })) : (stats?.monthlyTrend?.slice(-6) ?? []).map((m) => ({ name: m.month.slice(5), total: m.total, color: "#6366f1" }));
  return <div className="flex-1 p-6 overflow-y-auto scrollbar-thin space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Reports</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Aggregated spending analysis</p>
        </div>
        <div className="flex gap-3">
          <div className="w-36">
            <Label htmlFor="report-period">Period</Label>
            <Select id="report-period" value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="half-yearly">Half-Yearly</option>
            </Select>
          </div>
          <div className="w-24">
            <Label htmlFor="report-year">Year</Label>
            <Select id="report-year" value={year} onChange={(e) => setYear(Number(e.target.value))}>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </Select>
          </div>
        </div>
      </div>

      {loading ? <div className="flex justify-center py-12"><Spinner className="w-7 h-7" /></div> : <>
          {
    /* Period Summary */
  }
          <Card className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/50 flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{periodLabel} Total</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{fmt(displayValue ?? 0)}</p>
            </div>
          </Card>

          {
    /* Bar Chart */
  }
          <Card>
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
              {period === "half-yearly" ? "Monthly Breakdown (Last 6 Months)" : "Category Breakdown"}
            </h2>
            {barData.length === 0 ? <div className="flex items-center justify-center h-40 text-sm text-slate-400">No data for this period</div> : <ResponsiveContainer width="100%" height={260}>
                <BarChart data={barData} margin={{ top: 4, right: 8, bottom: 20, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${currency}${(v / 1e3).toFixed(0)}k`} width={50} />
                  <Tooltip formatter={(v) => [fmt(Number(v ?? 0)), "Spent"]} />
                  <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                    {barData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>}
          </Card>

          {
    /* Category Table */
  }
          {period !== "half-yearly" && <Card className="p-0 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-800/50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Category</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Amount</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {(stats?.byCategory?.filter((c) => c.total > 0) ?? []).map((c) => {
    const pct = displayValue && displayValue > 0 ? (c.total / displayValue * 100).toFixed(1) : "0";
    return <tr key={c.id} className="border-b border-slate-50 dark:border-slate-700/30">
                        <td className="px-4 py-3 flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                          <span className="text-slate-700 dark:text-slate-300">{c.name}</span>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-800 dark:text-slate-200">{fmt(c.total)}</td>
                        <td className="px-4 py-3 text-right text-slate-500 dark:text-slate-400">{pct}%</td>
                      </tr>;
  })}
                </tbody>
              </table>
            </Card>}
        </>}
    </div>;
}
