import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, ChevronUp, LifeBuoy } from 'lucide-react';
import { getCurrentUser } from '../services/auth';
import {
  createSupportTicket,
  fetchSupportTicketDetail,
  fetchMySupportTickets,
  uploadImage,
  type SupportCategory,
  type SupportTicket,
} from '../services/api';

const categoryLabels: Record<SupportCategory, string> = {
  WEBSITE: 'Lỗi / vấn đề website',
  ORDER: 'Vấn đề đơn hàng',
  ACCOUNT: 'Tài khoản',
  OTHER: 'Khác',
};

const statusLabels = {
  OPEN: 'Đang chờ',
  ACKNOWLEDGED: 'Đã ghi nhận',
  IN_PROGRESS: 'Đang xử lý',
  WAITING_FOR_USER: 'Chờ thông tin từ bạn',
  RESOLVED: 'Đã xử lý',
  CLOSED: 'Đã đóng',
};

export function SupportPage() {
  const user = getCurrentUser();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [category, setCategory] = useState<SupportCategory>('WEBSITE');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [orderId, setOrderId] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [details, setDetails] = useState<Record<number, SupportTicket>>({});
  const [detailLoading, setDetailLoading] = useState<number | null>(null);
  const [attachments, setAttachments] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      setTickets(await fetchMySupportTickets(user.id));
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Không tải được yêu cầu hỗ trợ' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setSending(true);
    setMessage(null);
    try {
      await createSupportTicket(user.id, {
        category,
        subject,
        description,
        orderId: orderId ? Number(orderId) : undefined,
        attachmentUrls: attachments,
      });
      setSubject('');
      setDescription('');
      setOrderId('');
      setAttachments([]);
      setMessage({ type: 'success', text: 'Đã gửi yêu cầu hỗ trợ đến admin.' });
      await load();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Không gửi được yêu cầu hỗ trợ' });
    } finally {
      setSending(false);
    }
  };

  const handleAttachmentChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    if (attachments.length + files.length > 5) {
      setMessage({ type: 'error', text: 'Chỉ được tải tối đa 5 ảnh.' });
      event.target.value = '';
      return;
    }
    setUploading(true);
    setMessage(null);
    try {
      const urls = await Promise.all(files.map(file => uploadImage(file).then(result => result.url)));
      setAttachments(previous => [...previous, ...urls]);
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Không tải được ảnh' });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const toggleHistory = async (ticketId: number) => {
    if (expanded === ticketId) {
      setExpanded(null);
      return;
    }
    setExpanded(ticketId);
    if (details[ticketId]) return;
    setDetailLoading(ticketId);
    try {
      const detail = await fetchSupportTicketDetail(ticketId);
      setDetails(previous => ({ ...previous, [ticketId]: detail }));
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Không tải được lịch sử hỗ trợ' });
    } finally {
      setDetailLoading(null);
    }
  };

  if (!user) {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-center">Vui lòng đăng nhập để gửi hỗ trợ.</div>;
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-blue-50 p-3 text-blue-600"><LifeBuoy size={24} /></div>
        <div>
          <h1 className="text-2xl font-bold text-gray-950">Trung tâm hỗ trợ</h1>
          <p className="text-sm text-gray-500">Gửi lỗi website hoặc vấn đề đơn hàng cho admin.</p>
        </div>
      </div>

      {message && (
        <div className={`mb-5 flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${message.type === 'success' ? 'border-emerald-100 bg-emerald-50 text-emerald-700' : 'border-red-100 bg-red-50 text-red-700'}`}>
          {message.type === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
        <form onSubmit={handleSubmit} className="h-fit rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="mb-4 font-semibold text-gray-900">Gửi yêu cầu mới</h2>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Danh mục</label>
              <select value={category} onChange={event => setCategory(event.target.value as SupportCategory)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm">
                {Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            {category === 'ORDER' && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Mã đơn hàng (nếu có)</label>
                <input type="number" value={orderId} onChange={event => setOrderId(event.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm" />
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Tiêu đề</label>
              <input required maxLength={200} value={subject} onChange={event => setSubject(event.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Nội dung</label>
              <textarea required rows={6} value={description} onChange={event => setDescription(event.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Ảnh minh họa (tối đa 5 ảnh)</label>
              <input type="file" accept="image/*" multiple onChange={handleAttachmentChange} disabled={uploading || attachments.length >= 5} className="block w-full text-sm text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-blue-700" />
              {attachments.length > 0 && (
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {attachments.map((url, index) => (
                    <div key={url} className="group relative">
                      <img src={url} alt={`Ảnh hỗ trợ ${index + 1}`} className="h-20 w-full rounded-lg object-cover" />
                      <button type="button" onClick={() => setAttachments(previous => previous.filter((_, i) => i !== index))} className="absolute right-1 top-1 rounded-full bg-black/70 px-1.5 text-xs text-white">×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button disabled={sending || uploading} className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
              {uploading ? 'Đang tải ảnh...' : sending ? 'Đang gửi...' : 'Gửi hỗ trợ'}
            </button>
          </div>
        </form>

        <section className="rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-5 py-4 font-semibold">Yêu cầu của tôi</div>
          {loading ? (
            <div className="px-5 py-12 text-center text-sm text-gray-500">Đang tải...</div>
          ) : tickets.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-gray-500">Chưa có yêu cầu hỗ trợ.</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {tickets.map(ticket => (
                <div key={ticket.id} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-900">#{ticket.id} - {ticket.subject}</p>
                      <p className="mt-1 text-xs text-gray-500">{categoryLabels[ticket.category]} • {new Date(ticket.createdAt).toLocaleString('vi-VN')}</p>
                    </div>
                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold">{statusLabels[ticket.status]}</span>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm text-gray-600">{ticket.description}</p>
                  {ticket.attachmentUrls && ticket.attachmentUrls.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {ticket.attachmentUrls.map((url, index) => (
                        <a key={url} href={url} target="_blank" rel="noreferrer">
                          <img src={url} alt={`Ảnh đính kèm ${index + 1}`} className="h-24 w-full rounded-lg object-cover" />
                        </a>
                      ))}
                    </div>
                  )}
                  {ticket.adminResponse && (
                    <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">
                      <strong>Phản hồi admin:</strong> {ticket.adminResponse}
                    </div>
                  )}
                  <button type="button" onClick={() => toggleHistory(ticket.id)} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-600">
                    {expanded === ticket.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    Lịch sử xử lý
                  </button>
                  {expanded === ticket.id && (
                    <div className="mt-3 border-l-2 border-gray-200 pl-4">
                      {detailLoading === ticket.id ? (
                        <p className="text-sm text-gray-500">Đang tải lịch sử...</p>
                      ) : (details[ticket.id]?.history || []).length === 0 ? (
                        <p className="text-sm text-gray-500">Chưa có hoạt động.</p>
                      ) : (
                        details[ticket.id].history?.map(event => (
                          <div key={event.id} className="relative pb-4">
                            <div className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-blue-500" />
                            <p className="text-xs text-gray-400">{new Date(event.createdAt).toLocaleString('vi-VN')} • {event.actorType === 'ADMIN' ? 'Admin' : 'Người dùng'}</p>
                            <p className="mt-1 text-sm text-gray-700">
                              {event.action === 'CREATED' ? 'Đã gửi yêu cầu hỗ trợ.' :
                                event.action === 'RESPONDED' ? 'Admin đã phản hồi.' :
                                event.fromStatus && event.toStatus ? `Chuyển trạng thái: ${statusLabels[event.fromStatus]} → ${statusLabels[event.toStatus]}` : event.action}
                            </p>
                            {event.message && <p className="mt-1 whitespace-pre-wrap rounded bg-gray-50 p-2 text-sm text-gray-600">{event.message}</p>}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
