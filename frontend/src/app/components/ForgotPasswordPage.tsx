import { useState } from 'react';
import { Link } from 'react-router';
import { AlertCircle, Bike, CheckCircle2, KeyRound, Mail, Lock } from 'lucide-react';
import { requestPasswordResetOtp, resetPasswordWithOtp } from '../services/auth';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState<'email' | 'reset' | 'done'>('email');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');

    if (step === 'email') {
      setLoading(true);
      try {
        await requestPasswordResetOtp(email);
        setStep('reset');
        setNotice('Nếu email có tài khoản, mã OTP sẽ được gửi đến hộp thư của bạn.');
      } catch (err: any) {
        setError(err.message || 'Không gửi được mã OTP');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (newPassword.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    setLoading(true);
    try {
      await resetPasswordWithOtp(email, code, newPassword);
      setStep('done');
    } catch (err: any) {
      setError(err.message || 'Không đặt lại được mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      await requestPasswordResetOtp(email);
      setCode('');
      setNotice('Nếu email có tài khoản, mã OTP sẽ được gửi đến hộp thư của bạn.');
    } catch (err: any) {
      setError(err.message || 'Không gửi lại được mã OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-120px)] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl shadow-xl shadow-blue-600/25 mb-4">
            <Bike size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Quên mật khẩu</h1>
          <p className="text-gray-500 mt-1">Xác minh email để đặt mật khẩu mới</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 p-8">
          {step === 'done' ? (
            <div className="text-center">
              <CheckCircle2 size={48} className="mx-auto text-emerald-500 mb-4" />
              <h2 className="text-lg font-semibold text-gray-900">Đã đổi mật khẩu</h2>
              <p className="text-sm text-gray-500 mt-2">Bạn có thể đăng nhập bằng mật khẩu mới.</p>
              <Link to="/login" className="mt-6 inline-flex w-full justify-center py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700">
                Quay lại đăng nhập
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="flex items-center gap-3 p-3 bg-red-50 border border-red-100 rounded-xl text-red-700 text-sm">
                  <AlertCircle size={18} className="flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              {notice && <p className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-blue-700 text-sm">{notice}</p>}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="email"
                    value={email}
                    onChange={event => setEmail(event.target.value)}
                    placeholder="email@example.com"
                    maxLength={100}
                    required
                    readOnly={step === 'reset'}
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 focus:bg-white transition-all text-sm"
                  />
                </div>
              </div>

              {step === 'reset' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Mã OTP</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        value={code}
                        onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="Nhập mã 6 chữ số"
                        maxLength={6}
                        required
                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 focus:bg-white transition-all text-sm tracking-[0.3em]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Mật khẩu mới</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input
                        type="password"
                        value={newPassword}
                        onChange={event => setNewPassword(event.target.value)}
                        placeholder="Tối thiểu 6 ký tự"
                        required
                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 focus:bg-white transition-all text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Xác nhận mật khẩu mới</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={event => setConfirmPassword(event.target.value)}
                        placeholder="Nhập lại mật khẩu mới"
                        required
                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 focus:bg-white transition-all text-sm"
                      />
                    </div>
                  </div>
                  <div className="text-right">
                    <button type="button" onClick={handleResend} disabled={loading} className="text-sm font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50">
                      Gửi lại mã OTP
                    </button>
                    <button
                      type="button"
                      onClick={() => { setStep('email'); setCode(''); setNotice(''); setError(''); }}
                      className="ml-4 text-sm font-medium text-gray-500 hover:text-gray-700"
                    >
                      Đổi email
                    </button>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg shadow-blue-600/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? 'Đang xử lý...' : step === 'email' ? 'Gửi mã OTP' : 'Xác nhận và đổi mật khẩu'}
              </button>
            </form>
          )}

          {step !== 'done' && (
            <p className="text-center text-sm text-gray-500 mt-6">
              Nhớ mật khẩu rồi?{' '}
              <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700">Đăng nhập</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
