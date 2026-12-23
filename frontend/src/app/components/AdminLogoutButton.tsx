import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router';
import { logout } from '../services/auth';

export function AdminLogoutButton({ className = '' }: { className?: string }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className={`inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 ${className}`}
    >
      <LogOut size={16} />
      Đăng xuất
    </button>
  );
}
