import { useState, useRef } from "react";
import { PlusCircle, CheckCircle2 } from "lucide-react";
import { Card, Button, Input, Select, Label } from "../components/ui";
import { useAppContext } from "../context/AppContext";
import { today, PAYMENT_METHODS } from "../lib/utils";
import { api } from "../lib/api";
const EMPTY = {
  amount: "",
  category_id: "",
  description: "",
  date: today(),
  payment_method: "UPI"
};
export default function AddExpense({ onSuccess }) {
  const { categories, currency } = useAppContext();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const amountInputRef = useRef(null);
  function set(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  }
  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) {
      return setError("Please enter a valid amount.");
    }
    setLoading(true);
    try {
      await api.expenses.create({
        amount: Number(form.amount),
        category_id: form.category_id ? Number(form.category_id) : null,
        description: form.description,
        date: form.date,
        payment_method: form.payment_method
      });
      setForm({ ...EMPTY, date: today() });
      setSaved(true);
      amountInputRef.current?.focus();
      setTimeout(() => setSaved(false), 2500);
      onSuccess?.();
    } catch {
      setError("Failed to save expense.");
    } finally {
      setLoading(false);
    }
  }
  return <div className="flex-1 p-6 overflow-y-auto scrollbar-thin">
      <div className="max-w-lg">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Add Expense</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Log a new transaction</p>
        </div>

        <Card>
          <form id="add-expense-form" onSubmit={handleSubmit} className="space-y-4">
            {
    /* Amount */
  }
            <div>
              <Label htmlFor="amount">Amount ({currency})</Label>
              <Input
    ref={amountInputRef}
    id="amount"
    type="number"
    min="0.01"
    step="0.01"
    placeholder="0.00"
    value={form.amount}
    onChange={(e) => set("amount", e.target.value)}
    required
  />
            </div>

            {
    /* Category */
  }
            <div>
              <Label htmlFor="category">Category</Label>
              <Select
    id="category"
    value={form.category_id}
    onChange={(e) => set("category_id", e.target.value)}
  >
                <option value="">— Uncategorized —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>

            {
    /* Description */
  }
            <div>
              <Label htmlFor="description">Description</Label>
              <Input
    id="description"
    type="text"
    placeholder="e.g. Lunch at restaurant"
    value={form.description}
    onChange={(e) => set("description", e.target.value)}
  />
            </div>

            {
    /* Date */
  }
            <div>
              <Label htmlFor="expense-date">Date</Label>
              <Input
    id="expense-date"
    type="date"
    value={form.date}
    onChange={(e) => set("date", e.target.value)}
    required
  />
            </div>

            {
    /* Payment Method */
  }
            <div>
              <Label htmlFor="payment-method">Payment Method</Label>
              <Select
    id="payment-method"
    value={form.payment_method}
    onChange={(e) => set("payment_method", e.target.value)}
  >
                {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </Select>
            </div>

            {
    /* Error */
  }
            {error && <p className="text-xs text-red-500 dark:text-red-400 font-medium">{error}</p>}

            {
    /* Submit */
  }
            <div className="flex items-center gap-3 pt-2">
              <Button id="add-expense-submit" type="submit" size="lg" disabled={loading} className="flex-1 justify-center">
                {loading ? "Saving…" : <><PlusCircle className="w-4 h-4" /> Add Expense</>}
              </Button>
              {saved && <div className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  Saved!
                </div>}
            </div>
          </form>
        </Card>
      </div>
    </div>;
}
