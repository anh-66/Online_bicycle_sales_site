import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { AlertCircle, CheckCircle2, Percent, Save, ShieldCheck } from 'lucide-react';
import { getCurrentUser } from '../services/auth';
import { AdminNavigation } from './AdminNavigation';
import { fetchPlatformFee, updatePlatformFee } from '../services/api';

export function AdminPlatformFeePage() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [rate, setRate] = useState('3');
  const [savedRate, setSavedRate] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'ADMIN') {
      setMessage({ type: 'error', text: 'Chỉ tài khoản ADMIN mới được chỉnh phí sàn.' });
      setLoading(false);
      return;
    }

    fetchPlatformFee()
      .then(data => {
        setRate(String(data.commissionRate));
        setSavedRate(data.commissionRate);
      })
      .catch(error => setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Không tải được phí sàn.',
      }))
      .finally(() => setLoading(false));
  }, [navigate, user?.id]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const newRate = Number(rate);
    if (!Number.isFinite(newRate) || newRate < 0 || newRate > 100 || !/^\d+(\.\d{1,2})?$/.test(rate)) {
      setMessage({ type: 'error', text: 'Phí sàn phải từ 0% đến 100% và tối đa 2 chữ số thập phân.' });
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const updated = await updatePlatformFee(newRate);
      setRate(String(updated.commissionRate));
      const changed = savedRate !== null && savedRate !== updated.commissionRate;
      setSavedRate(updated.commissionRate);
      setMessage({
        type: 'success',
        text: changed
          ? 'Đã cập nhật phí sàn và gửi thông báo đến tất cả seller. Mức phí mới áp dụng cho đơn hàng tạo từ bây giờ.'
          : 'Mức phí không thay đổi nên không gửi thông báo.',
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Cập nhật phí sàn thất bại.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/80">
      <AdminNavigation />
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto max-w-[1100px] px-4 py-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <ShieldCheck size={14} />
                Quản trị hệ thống
              </div>
              <h1 className="text-2xl font-bold text-gray-950">Cài đặt phí sàn</h1>
              <p className="mt-1 text-sm text-gray-500">Phí được tính theo phần trăm trên tổng tiền sản phẩm, không bao gồm vận chuyển.</p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] px-4 py-6">
        {message && (
          <div className={`mb-5 flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${
            message.type === 'success'
              ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
              : 'border-red-100 bg-red-50 text-red-700'
          }`}>
            {message.type === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
            <span>{message.text}</span>
          </div>
        )}

        <section className="max-w-2xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="commission-rate" className="mb-2 block text-sm font-semibold text-gray-800">
                Tỷ lệ phí sàn
              </label>
              <div className="relative max-w-sm">
                <Percent size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="commission-rate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  required
                  value={rate}
                  onChange={event => setRate(event.target.value)}
                  disabled={loading || saving || savedRate === null || user?.role !== 'ADMIN'}
                  className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-lg font-semibold outline-none focus:border-blue-500 disabled:bg-gray-50"
                />
              </div>
            </div>

            <div className="rounded-lg bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-900">
              Ví dụ: với phí {rate || '0'}%, đơn hàng có tổng tiền sản phẩm 1.000.000 ₫ sẽ có phí sàn{' '}
              {Math.round((Number(rate) || 0) * 10000).toLocaleString('vi-VN')} ₫. Đơn cũ giữ nguyên mức phí đã ghi nhận.
            </div>

            <button
              type="submit"
              disabled={loading || saving || savedRate === null || user?.role !== 'ADMIN'}
              className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={16} />
              {saving ? 'Đang lưu...' : 'Lưu và thông báo seller'}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
