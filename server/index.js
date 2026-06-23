import express from 'express';
import cors from 'cors';
import { MongoClient } from 'mongodb';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'db.json');

// prefer MONGO_URI (from .env) but keep the old env var name as fallback
const MONGODB_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.MONGODB_DB || 'expense-manager';
const PORT = process.env.PORT || 4000;

const client = new MongoClient(MONGODB_URI);
let useMongo = true;
let db;
let categoriesColl;
let expensesColl;
let settingsColl;
let countersColl;

const store = {
  categories: [],
  expenses: [],
  settings: [],
  counters: { categoryid: 0, expenseid: 0 },
};

function ensureStoreFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8');
  }
}

function loadStore() {
  ensureStoreFile();
  const content = fs.readFileSync(DATA_FILE, 'utf-8');
  const parsed = JSON.parse(content);
  store.categories = parsed.categories ?? [];
  store.expenses = parsed.expenses ?? [];
  store.settings = parsed.settings ?? [];
  store.counters = parsed.counters ?? { categoryid: 0, expenseid: 0 };
}

function saveStore() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8');
}

function parseIntOrUndefined(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}

const defaultCategories = [
  { name: 'Food & Dining',    color: '#F97316', icon: 'UtensilsCrossed' },
  { name: 'Transport',        color: '#3B82F6', icon: 'Car' },
  { name: 'Shopping',         color: '#A855F7', icon: 'ShoppingBag' },
  { name: 'Entertainment',    color: '#EC4899', icon: 'Tv' },
  { name: 'Health',           color: '#10B981', icon: 'HeartPulse' },
  { name: 'Utilities',        color: '#F59E0B', icon: 'Zap' },
  { name: 'Rent & Housing',   color: '#6366F1', icon: 'Home' },
  { name: 'Education',        color: '#14B8A6', icon: 'GraduationCap' },
  { name: 'Travel',           color: '#EF4444', icon: 'Plane' },
  { name: 'Other',            color: '#6B7280', icon: 'MoreHorizontal' },
];

async function getNextSequence(name) {
  if (useMongo) {
    const result = await countersColl.findOneAndUpdate(
      { _id: name },
      { $inc: { seq: 1 } },
      { returnDocument: 'after', upsert: true }
    );
    return result.value.seq;
  }

  const next = (store.counters[name] ?? 0) + 1;
  store.counters[name] = next;
  saveStore();
  return next;
}

async function seedData() {
  if (useMongo) {
    const categoriesCount = await categoriesColl.countDocuments();
    if (categoriesCount === 0) {
      const nextId = await getNextSequence('categoryid');
      const categories = defaultCategories.map((cat, index) => ({
        ...cat,
        id: nextId + index,
      }));
      await categoriesColl.insertMany(categories);
      await countersColl.updateOne({ _id: 'categoryid' }, { $set: { seq: nextId + categories.length - 1 } });
    }

    const settingsCount = await settingsColl.countDocuments();
    if (settingsCount === 0) {
      await settingsColl.insertMany([
        { key: 'currency', value: '₹' },
        { key: 'theme', value: 'light' },
      ]);
    }
    return;
  }

  if (store.categories.length === 0) {
    const nextId = await getNextSequence('categoryid');
    const categories = defaultCategories.map((cat, index) => ({
      ...cat,
      id: nextId + index,
    }));
    store.categories.push(...categories);
    store.counters.categoryid = nextId + categories.length - 1;
  }

  if (store.settings.length === 0) {
    store.settings.push({ key: 'currency', value: '₹' }, { key: 'theme', value: 'light' });
  }

  saveStore();
}

async function buildCategoryLookup() {
  if (useMongo) {
    const categories = await categoriesColl.find().toArray();
    return new Map(categories.map(category => [category.id, category]));
  }

  return new Map(store.categories.map(category => [category.id, category]));
}

app.get('/api/categories', async (req, res) => {
  if (useMongo) {
    const categories = await categoriesColl.find().sort({ name: 1 }).toArray();
    return res.json(categories);
  }
  res.json([...store.categories].sort((a, b) => a.name.localeCompare(b.name)));
});

app.post('/api/categories', async (req, res) => {
  const id = await getNextSequence('categoryid');
  const category = { id, ...req.body };
  if (useMongo) {
    await categoriesColl.insertOne(category);
    return res.json(category);
  }
  store.categories.push(category);
  saveStore();
  res.json(category);
});

app.put('/api/categories/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (useMongo) {
    await categoriesColl.updateOne({ id }, { $set: req.body });
    const updated = await categoriesColl.findOne({ id });
    return res.json(updated);
  }

  const category = store.categories.find(c => c.id === id);
  if (category) Object.assign(category, req.body);
  saveStore();
  res.json(category);
});

app.delete('/api/categories/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (useMongo) {
    await categoriesColl.deleteOne({ id });
    return res.json({ success: true });
  }

  store.categories = store.categories.filter(c => c.id !== id);
  saveStore();
  res.json({ success: true });
});

app.get('/api/expenses', async (req, res) => {
  if (useMongo) {
    const filter = {};

    if (req.query.categoryId) {
      const categoryId = parseIntOrUndefined(req.query.categoryId);
      if (categoryId != null) filter.category_id = categoryId;
    }

    if (req.query.paymentMethod) {
      filter.payment_method = req.query.paymentMethod;
    }

    if (req.query.dateFrom || req.query.dateTo) {
      filter.date = {};
      if (req.query.dateFrom) filter.date.$gte = req.query.dateFrom;
      if (req.query.dateTo) filter.date.$lte = req.query.dateTo;
    }

    if (req.query.search) {
      filter.description = { $regex: new RegExp(req.query.search, 'i') };
    }

    const limit = parseIntOrUndefined(req.query.limit);
    const expenses = await expensesColl.find(filter).sort({ date: -1, created_at: -1 }).limit(limit || 0).toArray();
    const categoryLookup = await buildCategoryLookup();

    return res.json(expenses.map(exp => {
      const category = categoryLookup.get(exp.category_id);
      return {
        ...exp,
        category_name: category?.name,
        category_color: category?.color,
        category_icon: category?.icon,
      };
    }));
  }

  let expenses = [...store.expenses];
  if (req.query.categoryId) {
    const categoryId = parseIntOrUndefined(req.query.categoryId);
    if (categoryId != null) expenses = expenses.filter(e => e.category_id === categoryId);
  }
  if (req.query.paymentMethod) {
    expenses = expenses.filter(e => e.payment_method === req.query.paymentMethod);
  }
  if (req.query.dateFrom) {
    expenses = expenses.filter(e => e.date >= req.query.dateFrom);
  }
  if (req.query.dateTo) {
    expenses = expenses.filter(e => e.date <= req.query.dateTo);
  }
  if (req.query.search) {
    const search = String(req.query.search).toLowerCase();
    expenses = expenses.filter(e => String(e.description || '').toLowerCase().includes(search));
  }

  const limit = parseIntOrUndefined(req.query.limit);
  if (limit) expenses = expenses.slice(0, limit);
  expenses.sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at));

  const categoryLookup = await buildCategoryLookup();
  res.json(expenses.map(exp => {
    const category = categoryLookup.get(exp.category_id);
    return {
      ...exp,
      category_name: category?.name,
      category_color: category?.color,
      category_icon: category?.icon,
    };
  }));
});

app.post('/api/expenses', async (req, res) => {
  const id = await getNextSequence('expenseid');
  const expense = {
    id,
    amount: req.body.amount,
    category_id: req.body.category_id ?? null,
    description: req.body.description ?? '',
    date: req.body.date,
    payment_method: req.body.payment_method ?? 'Cash',
    created_at: new Date().toISOString(),
  };

  if (useMongo) {
    await expensesColl.insertOne(expense);
    const categoryLookup = await buildCategoryLookup();
    const category = categoryLookup.get(expense.category_id);
    return res.json({
      ...expense,
      category_name: category?.name,
      category_color: category?.color,
      category_icon: category?.icon,
    });
  }

  store.expenses.push(expense);
  saveStore();
  const categoryLookup = await buildCategoryLookup();
  const category = categoryLookup.get(expense.category_id);
  res.json({
    ...expense,
    category_name: category?.name,
    category_color: category?.color,
    category_icon: category?.icon,
  });
});

app.put('/api/expenses/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (useMongo) {
    await expensesColl.updateOne({ id }, { $set: {
      amount: req.body.amount,
      category_id: req.body.category_id ?? null,
      description: req.body.description ?? '',
      date: req.body.date,
      payment_method: req.body.payment_method ?? 'Cash',
    }});
    const updated = await expensesColl.findOne({ id });
    const categoryLookup = await buildCategoryLookup();
    const category = categoryLookup.get(updated.category_id);
    return res.json({
      ...updated,
      category_name: category?.name,
      category_color: category?.color,
      category_icon: category?.icon,
    });
  }

  const expense = store.expenses.find(e => e.id === id);
  if (expense) {
    expense.amount = req.body.amount;
    expense.category_id = req.body.category_id ?? null;
    expense.description = req.body.description ?? '';
    expense.date = req.body.date;
    expense.payment_method = req.body.payment_method ?? 'Cash';
    saveStore();
  }

  const categoryLookup = await buildCategoryLookup();
  const category = categoryLookup.get(expense?.category_id);
  res.json({
    ...expense,
    category_name: category?.name,
    category_color: category?.color,
    category_icon: category?.icon,
  });
});

app.delete('/api/expenses/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (useMongo) {
    await expensesColl.deleteOne({ id });
    return res.json({ success: true });
  }

  store.expenses = store.expenses.filter(e => e.id !== id);
  saveStore();
  res.json({ success: true });
});

app.get('/api/stats/summary', async (req, res) => {
  const year = parseInt(req.query.year, 10) || new Date().getFullYear();
  const month = parseInt(req.query.month, 10) || (new Date().getMonth() + 1);

  const monthStart = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const monthEnd = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

  const quarterIndex = Math.floor((month - 1) / 3);
  const quarterStartMonth = quarterIndex * 3 + 1;
  const quarterEndMonth = quarterStartMonth + 2;
  const quarterStart = `${year}-${String(quarterStartMonth).padStart(2, '0')}-01`;
  const quarterEnd = `${year}-${String(quarterEndMonth).padStart(2, '0')}-${String(new Date(year, quarterEndMonth, 0).getDate()).padStart(2, '0')}`;
  const yearStart = `${year}-01-01`;
  const yearEnd = `${year}-12-31`;

  const categories = await buildCategoryLookup();
  const expenses = useMongo ? await expensesColl.find().toArray() : [...store.expenses];

  const filtered = expenses.filter(exp => exp.date >= monthStart && exp.date <= monthEnd);
  const byCategoryMap = new Map();
  filtered.forEach(exp => {
    const key = exp.category_id ?? null;
    byCategoryMap.set(key, (byCategoryMap.get(key) || 0) + exp.amount);
  });

  const byCategory = Array.from(byCategoryMap.entries())
    .map(([id, total]) => {
      const category = categories.get(id);
      return {
        id,
        name: category?.name ?? 'Uncategorized',
        color: category?.color ?? '#6B7280',
        icon: category?.icon ?? 'Tag',
        total,
      };
    })
    .sort((a, b) => b.total - a.total);

  const monthlyTotal = filtered.reduce((sum, exp) => sum + exp.amount, 0);
  const quarterlyTotal = expenses.reduce((sum, exp) => {
    return exp.date >= quarterStart && exp.date <= quarterEnd ? sum + exp.amount : sum;
  }, 0);
  const yearlyTotal = expenses.reduce((sum, exp) => {
    return exp.date >= yearStart && exp.date <= yearEnd ? sum + exp.amount : sum;
  }, 0);

  const now = new Date();
  const trendMonths = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (11 - index), 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  });

  const trendMap = new Map();
  expenses.forEach(exp => {
    const key = exp.date.slice(0, 7);
    if (key >= trendMonths[0] && key <= trendMonths[trendMonths.length - 1]) {
      trendMap.set(key, (trendMap.get(key) || 0) + exp.amount);
    }
  });

  const monthlyTrend = trendMonths.map(monthCode => ({ month: monthCode, total: trendMap.get(monthCode) || 0 }));

  res.json({
    monthly: monthlyTotal,
    quarterly: quarterlyTotal,
    yearly: yearlyTotal,
    byCategory,
    monthlyTrend,
  });
});

app.get('/api/settings', async (req, res) => {
  if (useMongo) {
    const rows = await settingsColl.find().toArray();
    return res.json(Object.fromEntries(rows.map(row => [row.key, row.value])));
  }
  res.json(Object.fromEntries(store.settings.map(row => [row.key, row.value])));
});

app.put('/api/settings', async (req, res) => {
  const { key, value } = req.body;
  if (useMongo) {
    await settingsColl.updateOne({ key }, { $set: { value } }, { upsert: true });
    const rows = await settingsColl.find().toArray();
    return res.json(Object.fromEntries(rows.map(row => [row.key, row.value])));
  }

  const existing = store.settings.find(row => row.key === key);
  if (existing) existing.value = value;
  else store.settings.push({ key, value });
  saveStore();
  res.json(Object.fromEntries(store.settings.map(row => [row.key, row.value])));
});

app.get('/api/backup/export-json', async (req, res) => {
  const categories = useMongo ? await categoriesColl.find().toArray() : store.categories;
  const expenses = useMongo ? await expensesColl.find().toArray() : store.expenses;
  const settings = useMongo ? await settingsColl.find().toArray() : store.settings;
  const content = JSON.stringify({ categories, expenses, settings, exportedAt: new Date().toISOString() }, null, 2);
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="expenses-backup-${new Date().toISOString().slice(0,10)}.json"`);
  res.send(content);
});

app.get('/api/backup/export-sqlite', async (req, res) => {
  const categories = useMongo ? await categoriesColl.find().toArray() : store.categories;
  const expenses = useMongo ? await expensesColl.find().toArray() : store.expenses;
  const settings = useMongo ? await settingsColl.find().toArray() : store.settings;
  const content = JSON.stringify({ categories, expenses, settings, exportedAt: new Date().toISOString() }, null, 2);
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="expenses-backup-${new Date().toISOString().slice(0,10)}.sqlite"`);
  res.send(content);
});

app.post('/api/backup/restore', async (req, res) => {
  const payload = req.body;
  if (!payload || !Array.isArray(payload.categories) || !Array.isArray(payload.expenses) || !Array.isArray(payload.settings)) {
    return res.status(400).json({ success: false, error: 'Invalid backup payload' });
  }

  if (useMongo) {
    await categoriesColl.deleteMany({});
    await expensesColl.deleteMany({});
    await settingsColl.deleteMany({});

    if (payload.categories.length) await categoriesColl.insertMany(payload.categories);
    if (payload.expenses.length) await expensesColl.insertMany(payload.expenses);
    if (payload.settings.length) await settingsColl.insertMany(payload.settings);

    const maxCatId = payload.categories.reduce((max, item) => Math.max(max, item.id ?? 0), 0);
    const maxExpId = payload.expenses.reduce((max, item) => Math.max(max, item.id ?? 0), 0);

    await countersColl.updateOne({ _id: 'categoryid' }, { $set: { seq: maxCatId } }, { upsert: true });
    await countersColl.updateOne({ _id: 'expenseid' }, { $set: { seq: maxExpId } }, { upsert: true });

    return res.json({ success: true });
  }

  store.categories = payload.categories;
  store.expenses = payload.expenses;
  store.settings = payload.settings;
  store.counters.categoryid = payload.categories.reduce((max, item) => Math.max(max, item.id ?? 0), 0);
  store.counters.expenseid = payload.expenses.reduce((max, item) => Math.max(max, item.id ?? 0), 0);
  saveStore();

  res.json({ success: true });
});

app.get('/api/ping', (req, res) => res.json({ success: true }));

async function startServer() {
  try {
    await client.connect();
    db = client.db(DB_NAME);
    categoriesColl = db.collection('categories');
    expensesColl = db.collection('expenses');
    settingsColl = db.collection('settings');
    countersColl = db.collection('counters');
    useMongo = true;
    await seedData();
    console.log('MongoDB connected, using MongoDB backend');
  } catch (error) {
    console.warn('MongoDB unavailable, falling back to local JSON backend:', error.message);
    useMongo = false;
    loadStore();
    await seedData();
  }

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
    console.log(`Backend mode: ${useMongo ? 'MongoDB' : 'Local JSON'}`);
  });
}

startServer().catch(error => {
  console.error('Failed to start server', error);
  process.exit(1);
});
