'use client';

import React, { useEffect, useState } from 'react';
import { Trash2, PlusCircle } from 'lucide-react';
import RadarShell from '@/components/radar/RadarShell';
import type { FinanceBudget, FinanceTransaction } from '@/lib/radar/finance';

interface FinanceSummaryResponse {
  period: 'today' | 'week' | 'month' | 'all';
  count: number;
  byCurrency: Record<string, { income: number; expense: number; net: number }>;
  expenseByCategory: Record<string, { amount: number; currency: string }>;
  budgets: FinanceBudget[];
  recent: FinanceTransaction[];
}

function fmt(amount: number, currency = 'IDR'): string {
  const safe = Number(amount) || 0;
  if (currency.toUpperCase() === 'USD') {
    return `$${safe.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  }
  return `Rp ${Math.round(safe).toLocaleString('id-ID')}`;
}

export default function PersonalFinancePage() {
  const [period, setPeriod] = useState<'today' | 'week' | 'month' | 'all'>('month');
  const [data, setData] = useState<FinanceSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    tx_type: 'expense' as 'income' | 'expense',
    amount: '',
    currency: 'IDR' as 'IDR' | 'USD',
    category: 'makan',
    note: '',
  });

  async function load(p = period) {
    setLoading(true);
    try {
      const res = await fetch(`/api/radar/finance?period=${p}`);
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(period);
  }, [period]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const numeric = Number(form.amount);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    setSaving(true);
    try {
      const res = await fetch('/api/radar/finance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tx_type: form.tx_type,
          amount: numeric,
          currency: form.currency,
          category: form.category || 'general',
          note: form.note,
        }),
      });
      if (res.ok) {
        setForm({ ...form, amount: '', note: '' });
        await load(period);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/radar/finance?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      await load(period);
    }
  }

  const idr = data?.byCurrency?.IDR || { income: 0, expense: 0, net: 0 };
  const usd = data?.byCurrency?.USD;

  return (
    <RadarShell
      title="Personal Finance"
      subtitle="Synced with your Telegram Bot (/in, /out, /saldo, /rekap, /budget)"
      actions={
        <div className="flex gap-1.5 rounded-lg border border-slate-200 bg-white p-1 text-xs">
          {(['today', 'week', 'month', 'all'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`rounded-md px-2.5 py-1 font-semibold capitalize ${
                period === p ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Income (IDR)</p>
            <p className="mt-1 text-xl font-bold text-emerald-700">+{fmt(idr.income, 'IDR')}</p>
            {usd && <p className="text-xs text-emerald-600">+{fmt(usd.income, 'USD')}</p>}
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Expense (IDR)</p>
            <p className="mt-1 text-xl font-bold text-rose-700">-{fmt(idr.expense, 'IDR')}</p>
            {usd && <p className="text-xs text-rose-600">-{fmt(usd.expense, 'USD')}</p>}
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Net Cashflow</p>
            <p className="mt-1 text-xl font-bold text-slate-900">{fmt(idr.net, 'IDR')}</p>
            {usd && <p className="text-xs text-slate-600">{fmt(usd.net, 'USD')}</p>}
          </div>
        </div>

        <form
          onSubmit={handleAdd}
          className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm sm:grid-cols-6"
        >
          <select
            value={form.tx_type}
            onChange={(e) => setForm({ ...form, tx_type: e.target.value as 'income' | 'expense' })}
            className="rounded-lg border border-slate-300 px-3 py-2"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <input
            type="number"
            required
            min="1"
            step="any"
            placeholder="Amount"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
          <select
            value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value as 'IDR' | 'USD' })}
            className="rounded-lg border border-slate-300 px-3 py-2"
          >
            <option value="IDR">IDR</option>
            <option value="USD">USD</option>
          </select>
          <input
            placeholder="Category (makan, freelance)"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
          <input
            placeholder="Note (optional)"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <PlusCircle size={14} /> {saving ? 'Saving...' : 'Add Entry'}
          </button>
        </form>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-sm font-bold text-slate-900">Recent Transactions</h2>
          {loading ? (
            <p className="text-xs text-slate-500">Loading transactions...</p>
          ) : !data?.recent?.length ? (
            <p className="text-xs text-slate-500">
              No transactions yet. Try sending <code>/out 35k makan siang</code> on Telegram!
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recent.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div>
                    <p className="font-semibold text-slate-800">
                      <span className="mr-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-slate-600">
                        {tx.id.slice(0, 6)}
                      </span>
                      {tx.category}
                      {tx.note ? <span className="ml-2 font-normal text-slate-500">— {tx.note}</span> : null}
                    </p>
                    <p className="text-xs text-slate-400">
                      {new Date(tx.occurred_at).toLocaleString()} · via {tx.source}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-bold ${
                        tx.tx_type === 'income' ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {tx.tx_type === 'income' ? '+' : '-'}
                      {fmt(tx.amount, tx.currency)}
                    </span>
                    <button
                      onClick={() => handleDelete(tx.id)}
                      className="text-slate-400 hover:text-rose-600"
                      title="Delete transaction"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </RadarShell>
  );
}
