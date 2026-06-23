import { useState, useCallback } from "react";
import { Plus, Pencil, Trash2, Tag } from "lucide-react";
import { Card, Button, Input, Label, Badge, EmptyState } from "../components/ui";
import { useAppContext } from "../context/AppContext";
import { api } from "../lib/api";
const ICON_OPTIONS = [
  "UtensilsCrossed",
  "Car",
  "ShoppingBag",
  "Tv",
  "HeartPulse",
  "Zap",
  "Home",
  "GraduationCap",
  "Plane",
  "MoreHorizontal",
  "Tag",
  "Coffee",
  "Music",
  "Dumbbell",
  "Gamepad2",
  "Gift",
  "Baby",
  "PawPrint",
  "Briefcase",
  "Shirt"
];
const COLOR_OPTIONS = [
  "#F97316",
  "#EF4444",
  "#EC4899",
  "#A855F7",
  "#6366F1",
  "#3B82F6",
  "#06B6D4",
  "#10B981",
  "#84CC16",
  "#F59E0B",
  "#6B7280",
  "#14B8A6"
];
const EMPTY = { name: "", color: "#6366F1", icon: "Tag" };
export default function Categories() {
  const { categories, reloadCategories } = useAppContext();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setShowForm(true);
  };
  const openEdit = (c) => {
    setEditing(c);
    setForm({ name: c.name, color: c.color, icon: c.icon });
    setShowForm(true);
  };
  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setForm(EMPTY);
  };
  const save = useCallback(async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    if (editing) {
      await api.categories.update(editing.id, form);
    } else {
      await api.categories.create(form);
    }
    await reloadCategories();
    setSaving(false);
    closeForm();
  }, [form, editing, reloadCategories]);
  const del = useCallback(async (id) => {
    if (!confirm("Delete this category? Expenses linked to it will become uncategorized.")) return;
    await api.categories.delete(id);
    await reloadCategories();
  }, [reloadCategories]);
  return <div className="flex-1 p-6 overflow-y-auto scrollbar-thin space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Categories</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{categories.length} categories</p>
        </div>
        <Button id="new-category-btn" onClick={openCreate} size="md">
          <Plus className="w-4 h-4" /> New Category
        </Button>
      </div>

      {
    /* Form */
  }
      {showForm && <Card className="border-2 border-indigo-200 dark:border-indigo-800">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
            {editing ? "Edit Category" : "Create Category"}
          </h2>
          <div className="space-y-4">
            {
    /* Name */
  }
            <div>
              <Label htmlFor="cat-name">Name</Label>
              <Input
    id="cat-name"
    value={form.name}
    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
    placeholder="e.g. Groceries"
  />
            </div>

            {
    /* Color */
  }
            <div>
              <Label>Color</Label>
              <div className="flex flex-wrap gap-2 mt-1">
                {COLOR_OPTIONS.map((c) => <button
    key={c}
    type="button"
    onClick={() => setForm((f) => ({ ...f, color: c }))}
    className={`w-7 h-7 rounded-full transition-all ${form.color === c ? "ring-2 ring-offset-2 ring-indigo-500 scale-110" : "opacity-70 hover:opacity-100 hover:scale-105"}`}
    style={{ backgroundColor: c }}
  />)}
              </div>
            </div>

            {
    /* Icon */
  }
            <div>
              <Label>Icon</Label>
              <div className="flex flex-wrap gap-2 mt-1">
                {ICON_OPTIONS.map((icon) => <button
    key={icon}
    type="button"
    onClick={() => setForm((f) => ({ ...f, icon }))}
    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all border ${form.icon === icon ? "bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700" : "bg-white dark:bg-slate-700 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-600 hover:border-indigo-300"}`}
  >
                    {icon}
                  </button>)}
              </div>
            </div>

            {
    /* Preview */
  }
            <div className="flex items-center gap-3 pt-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">Preview:</span>
              <Badge color={form.color}>{form.name || "Category Name"}</Badge>
            </div>

            {
    /* Actions */
  }
            <div className="flex gap-3 pt-1">
              <Button id="save-category-btn" onClick={save} disabled={saving || !form.name.trim()} className="flex-1 justify-center">
                {saving ? "Saving…" : editing ? "Save Changes" : "Create Category"}
              </Button>
              <Button id="cancel-category-btn" variant="secondary" onClick={closeForm}>Cancel</Button>
            </div>
          </div>
        </Card>}

      {
    /* Grid */
  }
      {categories.length === 0 ? <EmptyState icon={<Tag className="w-7 h-7" />} title="No categories yet" description="Create your first category to start organizing expenses." /> : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map((cat) => <Card key={cat.id} className="flex items-center gap-3 p-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${cat.color}20` }}>
                <Tag className="w-5 h-5" style={{ color: cat.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm truncate">{cat.name}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500">{cat.icon}</p>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <Button id={`edit-cat-${cat.id}`} variant="ghost" size="sm" className="px-2 py-1.5" onClick={() => openEdit(cat)}>
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button id={`del-cat-${cat.id}`} variant="danger" size="sm" className="px-2 py-1.5" onClick={() => del(cat.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </Card>)}
        </div>}
    </div>;
}
