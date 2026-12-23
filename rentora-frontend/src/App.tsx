import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { FEATURES } from './config/features';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import { WishlistProvider } from './context/WishlistContext';
import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { Footer } from './components/layout/Footer';
import { LocationModal } from './components/location/LocationModal';
import { SupportChatPill } from './components/common/SupportChatPill';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { MarketplacePage } from './pages/MarketplacePage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { ListingWizardPage } from './pages/ListingWizardPage';
import { OwnerDashboardPage } from './pages/OwnerDashboardPage';
import { AdminModerationPage } from './pages/AdminModerationPage';
import { RenterBookingsPage } from './pages/RenterBookingsPage';
import { OrdersPage } from './pages/OrdersPage';
import { WishlistPage } from './pages/WishlistPage';
import { CityLandingPage } from './pages/CityLandingPage';
import { CartPage } from './pages/CartPage';
import { KycVerificationPage } from './pages/KycVerificationPage';
import { HelpCenterPage } from './pages/HelpCenterPage';
import { LendLandingPage } from './pages/LendLandingPage';
import { AiChatDrawer } from './components/ai/AiChatDrawer';

// Protected Route Guard
const ProtectedRoute: React.FC<{ children: React.ReactNode; requiredRole?: string }> = ({ 
  children, 
  requiredRole 
}) => {
  const { isAuthenticated, isLoading, profile } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rentora-cloud">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-rentora-indigo border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm font-medium text-rentora-slate">Loading session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && !profile?.roles.some(r => r.includes(requiredRole))) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export const AppContent: React.FC = () => {
  useEffect(() => {
    document.title = FEATURES.AI_ENABLED
      ? 'Rentora — AI-Powered Peer-to-Peer Rental Marketplace'
      : 'Rentora — Peer-to-Peer Rental Marketplace';
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-rentora-cloud">
      <Navbar />
      <main className="flex-1 pb-16 md:pb-0">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route path="/explore" element={<Navigate to="/marketplace" replace />} />
          <Route path="/c/:citySlug" element={<CityLandingPage />} />
          <Route path="/products/:id" element={<ProductDetailsPage />} />
          <Route path="/help" element={<HelpCenterPage />} />
          <Route path="/faq" element={<HelpCenterPage />} />
          <Route path="/lend-with-rentora" element={<LendLandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <OrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/wishlist"
            element={
              <ProtectedRoute>
                <WishlistPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <RenterBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <CartPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/kyc"
            element={
              <ProtectedRoute>
                <KycVerificationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/listings/new"
            element={
              <ProtectedRoute requiredRole="OWNER">
                <ListingWizardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/listings/:id/edit"
            element={
              <ProtectedRoute requiredRole="OWNER">
                <ListingWizardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/listings"
            element={
              <ProtectedRoute requiredRole="OWNER">
                <OwnerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/moderation"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminModerationPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/marketplace" replace />} />
        </Routes>
      </main>
      
      {/* AI Assistant Drawer (bottom-right) */}
      {FEATURES.AI_ENABLED && <AiChatDrawer />}

      {/* Floating WhatsApp Customer Support Pill (bottom-left, FR-37) */}
      <SupportChatPill />

      {/* Global Location Selector Modal (FR-23) */}
      <LocationModal />

      <Footer />
      <BottomNav />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <LocationProvider>
          <WishlistProvider>
            <AppContent />
          </WishlistProvider>
        </LocationProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
