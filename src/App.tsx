import { useEffect, useRef, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { initialAuthSnapshot } from './lib/supabase';
import { CafeDataProvider, useCafeData } from './context/CafeDataContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { MenuSection } from './components/MenuSection';
import { GallerySection } from './components/GallerySection';
import { ReviewsSection } from './components/ReviewsSection';
import { ContactSection } from './components/ContactSection';
import { TrayDrawer } from './components/TrayDrawer';
import { Footer } from './components/Footer';
import { CustomerAuthPage } from './pages/CustomerAuthPage';
import { EmployeeLoginPage } from './pages/EmployeeLoginPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AuthCallbackPage } from './pages/AuthCallbackPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { EmployeeDashboard } from './pages/EmployeeDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { SpeedInsights } from '@vercel/speed-insights/react';

const SECTION_IDS = ['home', 'about', 'menu', 'gallery', 'reviews', 'contact'];

function CafeStorefrontPage() {
  const [activeSection, setActiveSection] = useState('home');
  const lockScrollSpyUntil = useRef(0);
  const {
    cart,
    trayOpen,
    setTrayOpen,
    toastText,
    addToCart,
    updateQuantity,
    clearCart,
  } = useCafeData();

  const handleSelectSection = (id: string) => {
    setActiveSection(id);
    lockScrollSpyUntil.current = Date.now() + 900;
  };

  useEffect(() => {
    const updateActiveFromScroll = () => {
      if (Date.now() < lockScrollSpyUntil.current) return;

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (atBottom) {
        setActiveSection('contact');
        return;
      }

      let current = SECTION_IDS[0];
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 160) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    updateActiveFromScroll();
    window.addEventListener('scroll', updateActiveFromScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateActiveFromScroll);
  }, []);

  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  return (
    <div className="min-h-screen bg-[#FFF7EB] text-[#302019] selection:bg-[#B77945]/25">
      <Navbar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        cartCount={cartCount}
        onOpenCart={() => setTrayOpen(true)}
      />

      <main>
        <HeroSection />
        <AboutSection />
        <MenuSection
          cart={cart}
          onAddToCart={(item) => addToCart(item)}
          onUpdateQuantity={(id, delta) => updateQuantity(id, delta)}
          onOpenCart={() => setTrayOpen(true)}
        />
        <GallerySection />
        <ReviewsSection />
        <ContactSection />
      </main>

      <Footer />

      <TrayDrawer
        open={trayOpen}
        onClose={() => setTrayOpen(false)}
        cart={cart}
        onUpdateQuantity={(id, delta) => updateQuantity(id, delta)}
        onClearCart={clearCart}
      />

      <AnimatePresence>
        {toastText && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 px-5 py-3 rounded-full bg-[#302019] text-[#FFF7EB] shadow-xl border border-[#B77945]/40 flex items-center gap-2.5 text-xs sm:text-sm font-medium"
          >
            <CheckCircle2 className="w-4 h-4 text-[#B77945] shrink-0" />
            <span>{toastText}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function RecoveryRedirectGuard() {
  const { isRecoverySession } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const handledInitialSnapshot = useRef(false);

  useEffect(() => {
    if (location.pathname === '/reset-password') return;

    if (!handledInitialSnapshot.current) {
      handledInitialSnapshot.current = true;
      if (
        initialAuthSnapshot.isRecoveryUrl ||
        initialAuthSnapshot.isRecoveryErrorUrl
      ) {
        navigate('/reset-password' + location.search, { replace: true });
        return;
      }
    }

    if (isRecoverySession && location.pathname === '/') {
      navigate('/reset-password', { replace: true });
    }
  }, [isRecoverySession, location.pathname, location.search, navigate]);

  return null;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <CafeDataProvider>
          <BrowserRouter>
            <RecoveryRedirectGuard />
            <Routes>
              <Route path="/" element={<CafeStorefrontPage />} />

              {/* Role-Specific Authentication Routes */}
              <Route path="/login" element={<CustomerAuthPage />} />
              <Route path="/employee/login" element={<EmployeeLoginPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/auth/callback" element={<AuthCallbackPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Customer Ordering Routes */}
              <Route
                path="/checkout"
                element={
                  <ProtectedRoute
                    allowedRoles={['customer', 'employee', 'admin']}
                    loginPath="/login"
                  >
                    <CheckoutPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/order-confirmation/:orderId"
                element={
                  <ProtectedRoute
                    allowedRoles={['customer', 'employee', 'admin']}
                    loginPath="/login"
                  >
                    <OrderConfirmationPage />
                  </ProtectedRoute>
                }
              />

              {/* Protected Role Dashboards */}
              <Route
                path="/customer/dashboard"
                element={
                  <ProtectedRoute
                    allowedRoles={['customer', 'employee', 'admin']}
                    loginPath="/login"
                  >
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employee/dashboard"
                element={
                  <ProtectedRoute
                    allowedRoles={['employee', 'admin']}
                    loginPath="/employee/login"
                  >
                    <EmployeeDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute
                    allowedRoles={['admin']}
                    loginPath="/admin/login"
                  >
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          <SpeedInsights />
        </CafeDataProvider>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
