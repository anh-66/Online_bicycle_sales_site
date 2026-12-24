import { useEffect, useState } from 'react';
import { AlertCircle, LifeBuoy, RefreshCw } from 'lucide-react';
import { AdminNavigation } from './AdminNavigation';
import {
  fetchAdminSupportTickets,
  updateAdminSupportTicket,
  type SupportStatus,
  type SupportTicket,
} from '../services/api';

const categoryLabels = {
  WEBSITE: 'Lỗi / website',
  ORDER: 'Đơn hàng',
  ACCOUNT: 'Tài khoản',
  OTHER: 'Khác',
};

const statusLabels: Record<SupportStatus, string> = {
  OPEN: 'Đang chờ',
  ACKNOWLEDGED: 'Đã ghi nhận',
  IN_PROGRESS: 'Đang xử lý',
  WAITING_FOR_USER: 'Chờ thông tin từ user',
  RESOLVED: 'Đã xử lý',
  CLOSED: 'Đã đóng',
};

export function AdminSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [responses, setResponses] = useState<Record<number, string>>({});
  const [statuses, setStatuses] = useState<Record<number, SupportStatus>>({});
  const [savingId, setSavingId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminSupportTickets();
      setTickets(data);
      setResponses(Object.fromEntries(data.map(ticket => [ticket.id, ticket.adminResponse || ''])));
      setStatuses(Object.fromEntries(data.map(ticket => [ticket.id, ticket.status])));
    } catch (err: any) {
      setError(err.message || 'Không tải được danh sách hỗ trợ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (ticketId: number) => {
    setSavingId(ticketId);
    setError('');
    try {
      await updateAdminSupportTicket(ticketId, {
        status: statuses[ticketId],
        adminResponse: responses[ticketId],
      });
      await load();
    } catch (err: any) {
      setError(err.message || 'Không cập nhật được yêu cầu hỗ trợ');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/80">
      <AdminNavigation />
      <main className="mx-auto max-w-[1320px] px-4 py-6">
        <div className="mb-5 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600"><LifeBuoy size={24} /></div>
            <div>
              <h1 className="text-2xl font-bold text-gray-950">Yêu cầu hỗ trợ</h1>
              <p className="text-sm text-gray-500">Tiếp nhận, phản hồi và cập nhật trạng thái xử lý.</p>
            </div>
          </div>
          <button onClick={load} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Tải lại
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={17} /> {error}
          </div>
        )}

        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          {loading ? (
            <div className="py-16 text-center text-sm text-gray-500">Đang tải...</div>
          ) : tickets.length === 0 ? (
            <div className="py-16 text-center text-sm text-gray-500">Chưa có yêu cầu hỗ trợ.</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {tickets.map(ticket => (
                <article key={ticket.id} className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-[1fr_360px]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-gray-950">#{ticket.id} - {ticket.subject}</h2>
                      <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold">{categoryLabels[ticket.category]}</span>
                      {ticket.orderId && <span className="text-xs text-gray-500">Đơn #{ticket.orderId}</span>}
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      {ticket.requesterName} ({ticket.requesterEmail}) • {new Date(ticket.createdAt).toLocaleString('vi-VN')}
                    </p>
                    <p className="mt-3 whitespace-pre-wrap text-sm text-gray-700">{ticket.description}</p>
                    {ticket.attachmentUrls && ticket.attachmentUrls.length > 0 && (
                      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {ticket.attachmentUrls.map((url, index) => (
                          <a key={url} href={url} target="_blank" rel="noreferrer">
                            <img src={url} alt={`Ảnh đính kèm ${index + 1}`} className="h-28 w-full rounded-lg object-cover" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-gray-600">Trạng thái</label>
                      <select
                        value={statuses[ticket.id] || ticket.status}
                        onChange={event => setStatuses(prev => ({ ...prev, [ticket.id]: event.target.value as SupportStatus }))}
                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                      >
                        {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-gray-600">Phản hồi cho user</label>
                      <textarea
                        rows={4}
                        value={responses[ticket.id] || ''}
                        onChange={event => setResponses(prev => ({ ...prev, [ticket.id]: event.target.value }))}
                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                        placeholder="Nội dung phản hồi..."
                      />
                    </div>
                    <button
                      disabled={savingId === ticket.id}
                      onClick={() => save(ticket.id)}
                      className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      {savingId === ticket.id ? 'Đang lưu...' : 'Lưu và gửi phản hồi'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
