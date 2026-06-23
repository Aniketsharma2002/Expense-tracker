import { useState } from "react";
import { Pencil, Trash2, Search, X, ChevronUp, ChevronDown } from "lucide-react";
import { Card, Button, Input, Select, Badge, EmptyState, Spinner } from "../components/ui";
import { useAppContext } from "../context/AppContext";
import { formatCurrency, formatDate, PAYMENT_METHODS } from "../lib/utils";
import { useExpenses } from "../hooks/useExpenses";
import { api } from "../lib/api";
export default function Ledger() {
  const { categories, currency } = useAppContext();
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [filterPayment, setFilterPayment] = useState("");
  const [filterMonth, setFilterMonth] = useState(() => {
    const now = /* @__PURE__ */ new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const [sortKey, setSortKey] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [refetchTrigger, setRefetchTrigger] = useState(0);
  const { expenses, loading } = useExpenses({
    search,
    filterCat,
    filterPayment,
    filterMonth,
    refetchTrigger
  });
  function toggleSort(key) {
    if (sortKey === key) setSortDir((d) => d === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  }
  const sorted = [...expenses].sort((a, b) => {
    let cmp = 0;
    if (sortKey === "date") cmp = a.date.localeCompare(b.date);
    else if (sortKey === "amount") cmp = a.amount - b.amount;
    else if (sortKey === "category_name") cmp = (a.category_name ?? "").localeCompare(b.category_name ?? "");
    return sortDir === "asc" ? cmp : -cmp;
  });
  function startEdit(exp) {
    setEditing(exp);
    setEditForm({
      amount: String(exp.amount),
      category_id: exp.category_id ? String(exp.category_id) : "",
      description: exp.description ?? "",
      date: exp.date,
      payment_method: exp.payment_method ?? "Cash"
    });
  }
  async function saveEdit() {
    if (!editing || !editForm) return;
    setSaving(true);
    await api.expenses.update(editing.id, {
      amount: Number(editForm.amount),
      category_id: editForm.category_id ? Number(editForm.category_id) : null,
      description: editForm.description,
      date: editForm.date,
      payment_method: editForm.payment_method
    });
    setSaving(false);
    setEditing(null);
    setEditForm(null);
    setRefetchTrigger((prev) => prev + 1);
  }
  async function deleteExp(id) {
    if (!confirm("Delete this expense?")) return;
    await api.expenses.delete(id);
    setRefetchTrigger((prev) => prev + 1);
  }
  const SortIcon = ({ k }) => sortKey === k ? sortDir === "asc" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" /> : <ChevronDown className="w-3 h-3 opacity-30" />;
  const totalExpenditure = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  return <div className="flex-1 p-6 overflow-y-auto scrollbar-thin space-y-4">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Ledger</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          {expenses.length} expenses
          {filterMonth !== "all" && <span className="ml-2 text-xs bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">
              {filterMonth === (/* @__PURE__ */ new Date()).toISOString().slice(0, 7) ? "Current Month" : (/* @__PURE__ */ new Date(filterMonth + "-01")).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
            </span>}
        </p>
        <div className="flex items-baseline gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">Total Expenditure:</span>
          <span className="text-xl font-bold text-slate-900 dark:text-white">{formatCurrency(totalExpenditure, currency)}</span>
        </div>
      </div>

      {
    /* Filters */
  }
      <Card className="p-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-40">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <Input id="ledger-search" className="pl-8" placeholder="Search description…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="w-44">
            <Select id="ledger-category-filter" value={filterCat} onChange={(e) => setFilterCat(e.target.value)}>
              <option value="">All Categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </div>
          <div className="w-44">
            <Select id="ledger-payment-filter" value={filterPayment} onChange={(e) => setFilterPayment(e.target.value)}>
              <option value="">All Payment Types</option>
              {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
            </Select>
          </div>
          <div className="w-44">
            <Select id="ledger-month-filter" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)}>
              <option value="all">All Months</option>
              {Array.from({ length: 12 }, (_, i) => {
    const date = /* @__PURE__ */ new Date();
    const targetDate = new Date(date.getFullYear(), date.getMonth() - i, 1);
    const value = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, "0")}`;
    const label = targetDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    return <option key={value} value={value}>{label}</option>;
  })}
            </Select>
          </div>
          {(search || filterCat || filterPayment) && <Button id="ledger-clear-filters" variant="ghost" size="sm" onClick={() => {
    setSearch("");
    setFilterCat("");
    setFilterPayment("");
    const now = /* @__PURE__ */ new Date();
    setFilterMonth(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`);
  }}>
              <X className="w-3.5 h-3.5" /> Clear
            </Button>}
        </div>
      </Card>

      {
    /* Table */
  }
      <Card className="p-0 overflow-hidden">
        {loading ? <div className="flex justify-center py-12"><Spinner className="w-6 h-6" /></div> : sorted.length === 0 ? <EmptyState icon={<Search className="w-7 h-7" />} title="No expenses found" description="Try adjusting your search or filters." /> : <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-800/50">
                  {[
    ["date", "Date"],
    ["", "Description"],
    ["category_name", "Category"],
    ["", "Payment"],
    ["amount", "Amount"],
    ["", ""]
  ].map(([key, label], i) => <th
    key={i}
    onClick={() => key ? toggleSort(key) : void 0}
    className={`px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap ${key ? "cursor-pointer hover:text-slate-700 dark:hover:text-slate-200 select-none" : ""}`}
  >
                      <span className="inline-flex items-center gap-1">
                        {label} {key && <SortIcon k={key} />}
                      </span>
                    </th>)}
                </tr>
              </thead>
              <tbody>
                {sorted.map((exp) => <tr key={exp.id} className="border-b border-slate-50 dark:border-slate-700/30 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    {editing?.id === exp.id && editForm ? (
    /* Edit Row */
    <>
                        <td className="px-4 py-2">
                          <Input id="edit-date" type="date" value={editForm.date} onChange={(e) => setEditForm((f) => f ? { ...f, date: e.target.value } : f)} className="w-36 py-1 text-xs" />
                        </td>
                        <td className="px-4 py-2">
                          <Input id="edit-description" type="text" value={editForm.description} onChange={(e) => setEditForm((f) => f ? { ...f, description: e.target.value } : f)} className="py-1 text-xs" />
                        </td>
                        <td className="px-4 py-2">
                          <Select id="edit-category" value={editForm.category_id} onChange={(e) => setEditForm((f) => f ? { ...f, category_id: e.target.value } : f)} className="py-1 text-xs">
                            <option value="">Uncategorized</option>
                            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                          </Select>
                        </td>
                        <td className="px-4 py-2">
                          <Select id="edit-payment" value={editForm.payment_method} onChange={(e) => setEditForm((f) => f ? { ...f, payment_method: e.target.value } : f)} className="py-1 text-xs">
                            {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                          </Select>
                        </td>
                        <td className="px-4 py-2">
                          <Input id="edit-amount" type="number" step="0.01" value={editForm.amount} onChange={(e) => setEditForm((f) => f ? { ...f, amount: e.target.value } : f)} className="w-28 py-1 text-xs" />
                        </td>
                        <td className="px-4 py-2">
                          <div className="flex gap-1.5">
                            <Button id="edit-save" size="sm" onClick={saveEdit} disabled={saving}>Save</Button>
                            <Button id="edit-cancel" size="sm" variant="ghost" onClick={() => {
      setEditing(null);
      setEditForm(null);
    }}>Cancel</Button>
                          </div>
                        </td>
                      </>
  ) : (
    /* Display Row */
    <>
                        <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-xs whitespace-nowrap">{formatDate(exp.date)}</td>
                        <td className="px-4 py-3 text-slate-800 dark:text-slate-200 max-w-[200px] truncate">{exp.description || <span className="text-slate-300 dark:text-slate-600 italic">—</span>}</td>
                        <td className="px-4 py-3">
                          {exp.category_name ? <Badge color={exp.category_color}>{exp.category_name}</Badge> : <span className="text-slate-400 text-xs">Uncategorized</span>}
                        </td>
                        <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-xs whitespace-nowrap">{exp.payment_method}</td>
                        <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">{formatCurrency(exp.amount, currency)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <Button id={`edit-btn-${exp.id}`} variant="ghost" size="sm" className="px-2 py-1.5" onClick={() => startEdit(exp)}>
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button id={`delete-btn-${exp.id}`} variant="danger" size="sm" className="px-2 py-1.5" onClick={() => deleteExp(exp.id)}>
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </>
  )}
                  </tr>)}
              </tbody>
            </table>
          </div>}
      </Card>
    </div>;
}
