import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingZalo from './components/FloatingZalo';
import OrderModal from './components/OrderModal';
import VietQRModal from './components/VietQRModal';

import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import FeaturesPage from './pages/FeaturesPage';
import PricingPage from './pages/PricingPage';
import DownloadPage from './pages/DownloadPage';
import GuidePage from './pages/GuidePage';
import LookupPage from './pages/LookupPage';
import AdminPage from './pages/AdminPage';
import { licenseApi } from './api/client';

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const isAdminRoute = location.pathname.startsWith('/admin');

  const [plans, setPlans] = useState([]);
  const [contact, setContact] = useState({
    phone: '0776.980.269',
    zalo: 'https://zalo.me/0776980269',
    email: 'support@ktstime.vn',
    companyName: 'KTS Software Enterprise'
  });
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [vietQrModalOpen, setVietQrModalOpen] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  useEffect(() => {
    licenseApi.getPackages()
      .then((res) => {
        if (res.success && res.plans) {
          setPlans(res.plans);
        }
        if (res.success && res.contactInfo) {
          const ci = res.contactInfo;
          const cleanZalo = (ci.zaloPhone || ci.hotline || '0776980269').replace(/\D/g, '');
          setContact((prev) => ({
            ...prev,
            companyName: ci.companyName || prev.companyName,
            phone: ci.hotline || prev.phone,
            zalo: `https://zalo.me/${cleanZalo}`,
            email: ci.supportEmail || prev.email
          }));
        }
      })
      .catch(console.error);
  }, []);

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setOrderModalOpen(true);
  };

  const handleOrderSuccess = (order) => {
    setOrderModalOpen(false);
    setCreatedOrder(order);
    setVietQrModalOpen(true);
  };

  const handleGoToLookup = (query) => {
    setVietQrModalOpen(false);
    navigate(`/tra-cuu?q=${encodeURIComponent(query || '')}`);
  };

  const defaultProPlan = plans.find((p) => p.id === 'PRO_YEARLY') || plans[0] || null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-blue-600 selection:text-white">
      {/* Public Navbar (Ẩn trên trang Admin để giao diện quản trị chuyên nghiệp) */}
      {!isAdminRoute && (
        <Navbar
          contact={contact}
          onOpenOrder={() => handleSelectPlan(defaultProPlan)}
        />
      )}

      {/* Main Pages Routed */}
      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                plans={plans}
                contact={contact}
                onSelectPlan={handleSelectPlan}
                onOpenLookup={() => navigate('/tra-cuu')}
              />
            }
          />

          <Route
            path="/thiet-bi"
            element={
              <ProductsPage
                onOpenConsultation={() => handleSelectPlan(defaultProPlan)}
              />
            }
          />
          <Route path="/san-pham" element={<Navigate to="/thiet-bi" replace />} />
          <Route path="/may-cham-cong" element={<Navigate to="/thiet-bi" replace />} />

          <Route
            path="/tinh-nang"
            element={
              <FeaturesPage
                onOpenOrder={() => handleSelectPlan(defaultProPlan)}
              />
            }
          />
          <Route path="/features" element={<Navigate to="/tinh-nang" replace />} />

          <Route
            path="/bang-gia"
            element={
              <PricingPage
                plans={plans}
                onSelectPlan={handleSelectPlan}
              />
            }
          />
          <Route path="/pricing" element={<Navigate to="/bang-gia" replace />} />

          <Route path="/tai-ve" element={<DownloadPage />} />
          <Route path="/download" element={<Navigate to="/tai-ve" replace />} />

          <Route
            path="/huong-dan"
            element={
              <GuidePage
                onOpenOrder={() => handleSelectPlan(defaultProPlan)}
                onOpenLookup={() => navigate('/tra-cuu')}
              />
            }
          />
          <Route path="/guide" element={<Navigate to="/huong-dan" replace />} />

          <Route
            path="/tra-cuu"
            element={
              <LookupPage
                onOpenOrder={() => handleSelectPlan(defaultProPlan)}
              />
            }
          />
          <Route path="/lookup" element={<Navigate to="/tra-cuu" replace />} />

          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/login" element={<Navigate to="/admin" replace />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Public Footer & Floating Zalo (ẩn trên Admin Console) */}
      {!isAdminRoute && <Footer contact={contact} />}
      {!isAdminRoute && <FloatingZalo contact={contact} />}

      {/* Order & Payment Modals */}
      <OrderModal
        isOpen={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        selectedPlan={selectedPlan}
        onSuccess={handleOrderSuccess}
      />

      <VietQRModal
        isOpen={vietQrModalOpen}
        onClose={() => setVietQrModalOpen(false)}
        order={createdOrder}
        onGoToLookup={handleGoToLookup}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
