import { Navigate, Routes, Route, useLocation } from 'react-router';
import { useEffect, useState, type ReactNode } from 'react';
import { getCurrentUser } from './services/auth';
import { Navigation } from './components/Navigation';
import { HeroSection } from './components/HeroSection';
import { MostRequested } from './components/MostRequested';
import { TopBrands } from './components/TopBrands';
import { TeamBikes } from './components/TeamBikes';
import { Categories } from './components/Categories';
import { Services } from './components/Services';
import { Footer } from './components/Footer';
import { ProductListPage } from './components/ProductListPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { LoginPage } from './components/LoginPage';
import { RegisterPage } from './components/RegisterPage';
import { ForgotPasswordPage } from './components/ForgotPasswordPage';
import { SellerDashboard } from './components/SellerDashboard';
import { CartPage } from './components/CartPage';
import { WishlistPage } from './components/WishlistPage';
import { MyOrdersPage } from './components/MyOrdersPage';
import { OrderDetailPage } from './components/OrderDetailPage';
import { InspectorDashboard } from './components/InspectorDashboard';
import { ShipperPortal } from './components/ShipperPortal';
import { ChatPage } from './components/ChatPage';
import { AdminPaymentsPage } from './components/AdminPaymentsPage';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { AdminPlatformFeePage } from './components/AdminPlatformFeePage';
import { AdminBannersPage } from './components/AdminBannersPage';
import { AdminStatisticsPage } from './components/AdminStatisticsPage';
import { AdminSupportPage } from './components/AdminSupportPage';
import { SupportPage } from './components/SupportPage';

function HomePage() {
  return (
    <>
      <HeroSection />
      <MostRequested />
      <TopBrands />
      <TeamBikes />
      <Categories />
      <Services />
    </>
  );
}

function UserRoute({ children }: { children: ReactNode }) {
  const user = getCurrentUser();
  if (user?.role === 'ADMIN') {
    return <Navigate to="/admin/users" replace />;
  }
  return <>{children}</>;
}

function AdminRoute({ children }: { children: ReactNode }) {
  const user = getCurrentUser();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const isShipperPortal = location.pathname.startsWith('/shipper');
  const isAdmin = currentUser?.role === 'ADMIN';

  useEffect(() => {
    const handleAuthChange = () => setCurrentUser(getCurrentUser());
    window.addEventListener('auth-change', handleAuthChange);
    return () => window.removeEventListener('auth-change', handleAuthChange);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {!isShipperPortal && !isAdmin && <Navigation />}
      <Routes>
        <Route path="/" element={<UserRoute><HomePage /></UserRoute>} />
        <Route path="/products" element={<UserRoute><ProductListPage /></UserRoute>} />
        <Route path="/products/:id" element={<UserRoute><ProductDetailPage /></UserRoute>} />
        <Route path="/login" element={<UserRoute><LoginPage /></UserRoute>} />
        <Route path="/register" element={<UserRoute><RegisterPage /></UserRoute>} />
        <Route path="/forgot-password" element={<UserRoute><ForgotPasswordPage /></UserRoute>} />
        <Route path="/cart" element={<UserRoute><CartPage /></UserRoute>} />
        <Route path="/wishlist" element={<UserRoute><WishlistPage /></UserRoute>} />
        <Route path="/orders" element={<UserRoute><MyOrdersPage /></UserRoute>} />
        <Route path="/orders/:id" element={<UserRoute><OrderDetailPage /></UserRoute>} />
        <Route path="/chat" element={<UserRoute><ChatPage /></UserRoute>} />
        <Route path="/support" element={<UserRoute><SupportPage /></UserRoute>} />
        <Route path="/seller/dashboard" element={<UserRoute><SellerDashboard /></UserRoute>} />
        <Route path="/inspector/dashboard" element={<UserRoute><InspectorDashboard /></UserRoute>} />
        <Route path="/admin" element={<AdminRoute><Navigate to="/admin/users" replace /></AdminRoute>} />
        <Route path="/admin/users" element={<AdminRoute><AdminDashboardPage initialTab="users" /></AdminRoute>} />
        <Route path="/admin/orders" element={<AdminRoute><AdminDashboardPage initialTab="orders" /></AdminRoute>} />
        <Route path="/admin/products" element={<AdminRoute><AdminDashboardPage initialTab="products" /></AdminRoute>} />
        <Route path="/admin/reports" element={<AdminRoute><AdminDashboardPage initialTab="reports" /></AdminRoute>} />
        <Route path="/admin/statistics" element={<AdminRoute><AdminStatisticsPage /></AdminRoute>} />
        <Route path="/admin/support" element={<AdminRoute><AdminSupportPage /></AdminRoute>} />
        <Route path="/admin/payments" element={<AdminRoute><AdminPaymentsPage /></AdminRoute>} />
        <Route path="/admin/platform-fee" element={<AdminRoute><AdminPlatformFeePage /></AdminRoute>} />
        <Route path="/admin/banners" element={<AdminRoute><AdminBannersPage /></AdminRoute>} />
        <Route path="/shipping/dashboard" element={<Navigate to="/shipper" replace />} />
        <Route path="/shipper" element={<UserRoute><ShipperPortal /></UserRoute>} />
        <Route path="/shipper/login" element={<UserRoute><ShipperPortal /></UserRoute>} />
      </Routes>
      {!isShipperPortal && !isAdmin && <Footer />}
    </div>
  );
}
