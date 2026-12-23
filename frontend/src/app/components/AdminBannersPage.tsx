import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import {
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { getCurrentUser } from '../services/auth';
import { AdminNavigation } from './AdminNavigation';
import {
  createAdminBanner,
  deleteAdminBanner,
  fetchAdminBanners,
  updateAdminBanner,
  uploadImage,
  type Banner,
  type BannerPayload,
} from '../services/api';

type BannerForm = {
  title: string;
  subtitle: string;
  badge: string;
  imageUrl: string;
  buttonText: string;
  targetUrl: string;
  active: boolean;
  sortOrder: string;
};

const blankForm: BannerForm = {
  title: '',
  subtitle: '',
  badge: '',
  imageUrl: '',
  buttonText: 'Khám phá ngay',
  targetUrl: '/products',
  active: true,
  sortOrder: '0',
};

function toForm(banner: Banner): BannerForm {
  return {
    title: banner.title,
    subtitle: banner.subtitle ?? '',
    badge: banner.badge ?? '',
    imageUrl: banner.imageUrl ?? '',
    buttonText: banner.buttonText ?? '',
    targetUrl: banner.targetUrl ?? '',
    active: banner.active,
    sortOrder: String(banner.sortOrder),
  };
}

export function AdminBannersPage() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<BannerForm>(blankForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'ADMIN') {
      setMessage({ type: 'error', text: 'Chỉ tài khoản ADMIN mới được quản lý banner.' });
      setLoading(false);
      return;
    }

    fetchAdminBanners()
      .then(items => {
        const ordered = [...items].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
        setBanners(ordered);
        if (ordered.length > 0) {
          setSelectedId(ordered[0].id);
          setForm(toForm(ordered[0]));
        }
      })
      .catch(error => setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Không tải được danh sách banner.',
      }))
      .finally(() => setLoading(false));
  }, [navigate, user?.id]);

  const startCreate = () => {
    setSelectedId(null);
    setForm({ ...blankForm, sortOrder: String(banners.length) });
    setMessage(null);
  };

  const selectBanner = (banner: Banner) => {
    setSelectedId(banner.id);
    setForm(toForm(banner));
    setMessage(null);
  };

  const handleImageSelected = async (file?: File) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Ảnh không được vượt quá 10 MB.' });
      return;
    }

    setUploadingImage(true);
    setMessage(null);
    try {
      const uploaded = await uploadImage(file);
      setForm(prev => ({ ...prev, imageUrl: uploaded.url }));
      setMessage({ type: 'success', text: 'Đã tải ảnh banner lên.' });
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Tải ảnh banner lên thất bại.' });
    } finally {
      setUploadingImage(false);
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const sortOrder = Number(form.sortOrder);
    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      setMessage({ type: 'error', text: 'Thứ tự hiển thị phải là số nguyên từ 0 trở lên.' });
      return;
    }

    const payload: BannerPayload = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim() || null,
      badge: form.badge.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
      buttonText: form.buttonText.trim() || null,
      targetUrl: form.targetUrl.trim() || null,
      active: form.active,
      sortOrder,
    };

    setSaving(true);
    setMessage(null);
    try {
      const saved = selectedId === null
        ? await createAdminBanner(payload)
        : await updateAdminBanner(selectedId, payload);
      const next = [...banners.filter(item => item.id !== saved.id), saved]
        .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
      setBanners(next);
      setSelectedId(saved.id);
      setForm(toForm(saved));
      setMessage({ type: 'success', text: selectedId === null ? 'Đã tạo banner.' : 'Đã cập nhật banner.' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Không lưu được banner.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (selectedId === null) return;
    const selected = banners.find(item => item.id === selectedId);
    if (!window.confirm(`Xóa banner “${selected?.title ?? ''}”?`)) return;

    setDeleting(true);
    setMessage(null);
    try {
      await deleteAdminBanner(selectedId);
      const remaining = banners.filter(item => item.id !== selectedId);
      setBanners(remaining);
      if (remaining.length > 0) {
        setSelectedId(remaining[0].id);
        setForm(toForm(remaining[0]));
      } else {
        setSelectedId(null);
        setForm(blankForm);
      }
      setMessage({ type: 'success', text: 'Đã xóa banner.' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Không xóa được banner.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const fieldClass = 'w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 disabled:bg-gray-50';
  const isAdmin = user?.role === 'ADMIN';

  return (
    <div className="min-h-screen bg-gray-50/80">
      <AdminNavigation />
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 py-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <ShieldCheck size={14} />
                Quản trị hệ thống
              </div>
              <h1 className="text-2xl font-bold text-gray-950">Quản lý banner</h1>
              <p className="mt-1 text-sm text-gray-500">Chỉnh nội dung, hình ảnh và thứ tự hiển thị banner trên trang chủ.</p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 py-6">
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

        {!isAdmin ? (
          <div className="rounded-xl border border-red-100 bg-white p-6 text-sm text-red-700">
            {user ? 'Tài khoản này không có quyền quản lý banner.' : 'Đang chuyển đến trang đăng nhập…'}
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[350px_minmax(0,1fr)]">
            <section className="h-fit rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-gray-900">Danh sách banner</h2>
                  <p className="mt-0.5 text-xs text-gray-500">{banners.length} banner</p>
                </div>
                <button
                  type="button"
                  onClick={startCreate}
                  disabled={loading || uploadingImage}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gray-900 px-3 py-2 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
                >
                  <Plus size={16} /> Thêm
                </button>
              </div>

              {loading ? (
                <div className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500">
                  <Loader2 size={18} className="animate-spin" /> Đang tải banner…
                </div>
              ) : banners.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-200 px-4 py-8 text-center">
                  <ImageIcon size={24} className="mx-auto text-gray-300" />
                  <p className="mt-2 text-sm font-medium text-gray-700">Chưa có banner nào</p>
                  <p className="mt-1 text-xs leading-5 text-gray-500">Tạo banner đầu tiên để hiển thị nội dung riêng trên trang chủ.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {banners.map(banner => (
                    <button
                      type="button"
                      key={banner.id}
                      onClick={() => selectBanner(banner)}
                      disabled={uploadingImage}
                      className={`flex w-full items-center gap-3 rounded-lg border p-2.5 text-left transition ${
                        selectedId === banner.id
                          ? 'border-blue-400 bg-blue-50/60 ring-1 ring-blue-100'
                          : 'border-gray-100 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="h-14 w-20 shrink-0 overflow-hidden rounded-md bg-gradient-to-br from-gray-800 to-blue-900">
                        {banner.imageUrl && <img src={banner.imageUrl} alt="" className="h-full w-full object-cover" />}
                      </div>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-gray-900">{banner.title}</span>
                        <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          banner.active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {banner.active ? 'Đang hiển thị' : 'Đã ẩn'}
                        </span>
                      </span>
                      <span className="text-xs font-medium text-gray-400">#{banner.sortOrder}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-gray-900">{selectedId === null ? 'Tạo banner mới' : 'Chỉnh sửa banner'}</h2>
                  <p className="mt-0.5 text-xs text-gray-500">Bản xem trước cập nhật ngay khi bạn chỉnh nội dung.</p>
                </div>
                {selectedId !== null && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting || saving}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {deleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                    Xóa banner
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="sm:col-span-2">
                    <span className="mb-1.5 block text-sm font-medium text-gray-700">Tiêu đề <span className="text-red-500">*</span></span>
                    <input
                      className={fieldClass}
                      required
                      maxLength={150}
                      value={form.title}
                      onChange={event => setForm(prev => ({ ...prev, title: event.target.value }))}
                      placeholder="Ví dụ: Tìm chiếc xe đạp phù hợp với bạn"
                      disabled={saving || deleting}
                    />
                  </label>

                  <label className="sm:col-span-2">
                    <span className="mb-1.5 block text-sm font-medium text-gray-700">Mô tả</span>
                    <textarea
                      className={`${fieldClass} min-h-20 resize-y`}
                      maxLength={1000}
                      value={form.subtitle}
                      onChange={event => setForm(prev => ({ ...prev, subtitle: event.target.value }))}
                      placeholder="Mô tả ngắn xuất hiện dưới tiêu đề"
                      disabled={saving || deleting}
                    />
                  </label>

                  <label>
                    <span className="mb-1.5 block text-sm font-medium text-gray-700">Nhãn nhỏ</span>
                    <input className={fieldClass} maxLength={80} value={form.badge} onChange={event => setForm(prev => ({ ...prev, badge: event.target.value }))} placeholder="Ví dụ: Ưu đãi mùa hè" disabled={saving || deleting} />
                  </label>
                  <label>
                    <span className="mb-1.5 block text-sm font-medium text-gray-700">Thứ tự hiển thị</span>
                    <input className={fieldClass} type="number" min="0" step="1" value={form.sortOrder} onChange={event => setForm(prev => ({ ...prev, sortOrder: event.target.value }))} disabled={saving || deleting} />
                  </label>

                  <div className="sm:col-span-2">
                    <span className="mb-1.5 block text-sm font-medium text-gray-700">Ảnh banner</span>
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.gif,.webp,image/jpeg,image/png,image/gif,image/webp"
                      className="hidden"
                      onChange={event => handleImageSelected(event.target.files?.[0])}
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => imageInputRef.current?.click()}
                        disabled={saving || deleting || uploadingImage}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                      >
                        {uploadingImage ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
                        {uploadingImage ? 'Đang tải ảnh…' : form.imageUrl ? 'Chọn ảnh khác' : 'Chọn ảnh từ máy'}
                      </button>
                      {form.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setForm(prev => ({ ...prev, imageUrl: '' }))}
                          disabled={saving || deleting || uploadingImage}
                          className="text-sm font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
                        >
                          Gỡ ảnh
                        </button>
                      )}
                      <span className="text-xs text-gray-400">JPEG, PNG, GIF hoặc WebP · tối đa 10 MB</span>
                    </div>
                  </div>

                  <label>
                    <span className="mb-1.5 block text-sm font-medium text-gray-700">Nội dung nút</span>
                    <input className={fieldClass} maxLength={60} value={form.buttonText} onChange={event => setForm(prev => ({ ...prev, buttonText: event.target.value }))} placeholder="Khám phá ngay" disabled={saving || deleting} />
                  </label>
                  <label>
                    <span className="mb-1.5 block text-sm font-medium text-gray-700">Đường dẫn khi bấm nút</span>
                    <input className={fieldClass} maxLength={500} value={form.targetUrl} onChange={event => setForm(prev => ({ ...prev, targetUrl: event.target.value }))} placeholder="/products" disabled={saving || deleting} />
                  </label>
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 px-3.5 py-3">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={event => setForm(prev => ({ ...prev, active: event.target.checked }))}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    disabled={saving || deleting}
                  />
                  <span>
                    <span className="block text-sm font-medium text-gray-800">Hiển thị trên trang chủ</span>
                    <span className="mt-0.5 block text-xs text-gray-500">Banner ẩn vẫn được giữ trong danh sách quản trị.</span>
                  </span>
                </label>

                <div>
                  <p className="mb-2 text-sm font-medium text-gray-700">Xem trước</p>
                  <div className="relative isolate flex min-h-[220px] items-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-950 via-gray-800 to-blue-900 p-6 sm:min-h-[250px] sm:p-9">
                    {form.imageUrl && (
                      <img
                        src={form.imageUrl}
                        alt=""
                        onError={event => { event.currentTarget.style.display = 'none'; }}
                        className="absolute inset-0 z-0 h-full w-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/75 via-black/50 to-black/10" />
                    <div className="relative z-20 max-w-xl text-white">
                      {form.badge && <span className="mb-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">{form.badge}</span>}
                      <p className="text-2xl font-extrabold leading-tight sm:text-4xl">{form.title || 'Tiêu đề banner'}</p>
                      {form.subtitle && <p className="mt-3 max-w-lg text-sm leading-6 text-white/85">{form.subtitle}</p>}
                      {form.buttonText && <span className="mt-5 inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold">{form.buttonText}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                  <button type="submit" disabled={saving || deleting || loading || uploadingImage} className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50">
                    {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                    {saving ? 'Đang lưu…' : selectedId === null ? 'Tạo banner' : 'Lưu thay đổi'}
                  </button>
                  {selectedId !== null && (
                    <button type="button" onClick={startCreate} disabled={saving || deleting} className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50">
                      Tạo banner mới
                    </button>
                  )}
                </div>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
