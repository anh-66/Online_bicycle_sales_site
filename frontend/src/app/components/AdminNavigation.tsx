import { Link, useLocation } from 'react-router';
import { Banknote, BarChart3, ClipboardList, Images, LifeBuoy, Package, Percent, ShoppingBag, Users } from 'lucide-react';
import { AdminLogoutButton } from './AdminLogoutButton';

const items = [
  { label: 'User', to: '/admin/users', icon: Users, activePaths: ['/admin/users'] },
  { label: 'Đơn hàng', to: '/admin/orders', icon: ShoppingBag, activePaths: ['/admin/orders'] },
  { label: 'Sản phẩm', to: '/admin/products', icon: Package, activePaths: ['/admin/products'] },
  { label: 'Kiểm định', to: '/admin/reports', icon: ClipboardList, activePaths: ['/admin/reports'] },
  { label: 'Thống kê', to: '/admin/statistics', icon: BarChart3, activePaths: ['/admin/statistics'] },
  { label: 'Hỗ trợ', to: '/admin/support', icon: LifeBuoy, activePaths: ['/admin/support'] },
  { label: 'Chuyển khoản', to: '/admin/payments', icon: Banknote, activePaths: ['/admin/payments'] },
  { label: 'Phí sàn', to: '/admin/platform-fee', icon: Percent, activePaths: ['/admin/platform-fee'] },
  { label: 'Banner', to: '/admin/banners', icon: Images, activePaths: ['/admin/banners'] },
];

export function AdminNavigation() {
  const location = useLocation();

  return (
    <div className="border-b border-gray-100 bg-white">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 overflow-x-auto px-4 py-3">
        <nav className="flex min-w-max items-center gap-2" aria-label="Điều hướng quản trị">
          {items.map(item => {
            const Icon = item.icon;
            const active = item.activePaths.includes(location.pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold ${
                  active
                    ? 'bg-gray-900 text-white'
                    : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <AdminLogoutButton className="shrink-0" />
      </div>
    </div>
  );
}
