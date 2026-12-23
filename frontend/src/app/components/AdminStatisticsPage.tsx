import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, PackageCheck, RefreshCw, Users } from 'lucide-react';
import { fetchAdminOrders, fetchAdminUsers, type OrderResponse } from '../services/api';
import { getCurrentUser } from '../services/auth';
import { AdminNavigation } from './AdminNavigation';

type Granularity = 'day' | 'month' | 'year';

function toDateInputValue(date: Date) {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

function periodKey(dateValue: string, granularity: Granularity) {
  const date = dateValue.slice(0, 10);
  if (granularity === 'year') return date.slice(0, 4);
  if (granularity === 'month') return date.slice(0, 7);
  return date;
}

export function AdminStatisticsPage() {
  const user = getCurrentUser();
  const today = useMemo(() => new Date(), []);
  const startDefault = useMemo(() => {
    const date = new Date(today);
    date.setDate(date.getDate() - 30);
    return toDateInputValue(date);
  }, [today]);

  const [granularity, setGranularity] = useState<Granularity>('month');
  const [from, setFrom] = useState(startDefault);
  const [to, setTo] = useState(toDateInputValue(today));
  const [users, setUsers] = useState<Awaited<ReturnType<typeof fetchAdminUsers>>>([]);
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [adminUsers, adminOrders] = await Promise.all([
        fetchAdminUsers(),
        fetchAdminOrders(),
      ]);
      setUsers(adminUsers);
      setOrders(adminOrders);
    } catch (err: any) {
      setError(err.message || 'Không tải được dữ liệu báo cáo');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'ADMIN') loadData();
  }, [user?.id]);

  const report = useMemo(() => {
    const inRange = (dateValue?: string) => {
      if (!dateValue) return false;
      const date = dateValue.slice(0, 10);
      return date >= from && date <= to;
    };

    const usersInRange = users.filter(item => inRange(item.createdAt));
    const soldOrders = orders.filter(
      order => order.orderStatus === 'DELIVERED' && inRange(order.createdAt),
    );
    const soldQuantity = soldOrders.reduce(
      (total, order) => total + order.items.reduce((sum, item) => sum + (item.quantity || 0), 0),
      0,
    );

    const groups = new Map<string, { users: number; sold: number }>();
    usersInRange.forEach(item => {
      if (!item.createdAt) return;
      const key = periodKey(item.createdAt, granularity);
      const group = groups.get(key) || { users: 0, sold: 0 };
      group.users += 1;
      groups.set(key, group);
    });
    soldOrders.forEach(order => {
      const key = periodKey(order.createdAt, granularity);
      const quantity = order.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
      const group = groups.get(key) || { users: 0, sold: 0 };
      group.sold += quantity;
      groups.set(key, group);
    });

    return {
      users: usersInRange.length,
      soldQuantity,
      rows: Array.from(groups.entries())
        .map(([period, values]) => ({ period, ...values }))
        .sort((a, b) => b.period.localeCompare(a.period)),
    };
  }, [users, orders, from, to, granularity]);

  const maxValue = Math.max(1, ...report.rows.flatMap(row => [row.users, row.sold]));

  return (
    <div className="min-h-screen bg-gray-50/80">
      <AdminNavigation />
      <main className="mx-auto max-w-[1320px] px-4 py-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-950">Báo cáo thống kê</h1>
            <p className="mt-1 text-sm text-gray-500">Thống kê user mới và số sản phẩm đã bán theo khoảng thời gian.</p>
          </div>
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Tải lại
          </button>
        </div>

        <section className="mb-5 grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-white p-4 md:grid-cols-[160px_1fr_1fr]">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Nhóm theo</label>
            <select
              value={granularity}
              onChange={event => setGranularity(event.target.value as Granularity)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm"
            >
              <option value="day">Ngày</option>
              <option value="month">Tháng</option>
              <option value="year">Năm</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Từ ngày</label>
            <input type="date" value={from} onChange={event => setFrom(event.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Đến ngày</label>
            <input type="date" value={to} onChange={event => setTo(event.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm" />
          </div>
        </section>

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        <section className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-3 text-blue-600"><Users size={22} /></div>
              <div>
                <p className="text-sm text-gray-500">User mới trong khoảng đã chọn</p>
                <p className="text-3xl font-bold text-gray-950">{report.users}</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600"><PackageCheck size={22} /></div>
              <div>
                <p className="text-sm text-gray-500">Sản phẩm đã bán (đơn DELIVERED)</p>
                <p className="text-3xl font-bold text-gray-950">{report.soldQuantity}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-gray-900">Chi tiết theo {granularity === 'day' ? 'ngày' : granularity === 'month' ? 'tháng' : 'năm'}</h2>
          </div>
          {loading ? (
            <div className="px-5 py-16 text-center text-sm text-gray-500">Đang tải dữ liệu...</div>
          ) : report.rows.length === 0 ? (
            <div className="px-5 py-16 text-center text-sm text-gray-500">Không có dữ liệu trong khoảng thời gian đã chọn.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">{granularity === 'day' ? 'Ngày' : granularity === 'month' ? 'Tháng' : 'Năm'}</th>
                    <th className="px-5 py-3 font-medium">User mới</th>
                    <th className="px-5 py-3 font-medium">Sản phẩm đã bán</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {report.rows.map(row => (
                    <tr key={row.period}>
                      <td className="px-5 py-3 font-semibold text-gray-900">{row.period}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="w-10">{row.users}</span>
                          <div className="h-2 min-w-32 flex-1 rounded bg-gray-100">
                            <div className="h-2 rounded bg-blue-500" style={{ width: `${(row.users / maxValue) * 100}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="w-10">{row.sold}</span>
                          <div className="h-2 min-w-32 flex-1 rounded bg-gray-100">
                            <div className="h-2 rounded bg-emerald-500" style={{ width: `${(row.sold / maxValue) * 100}%` }} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
