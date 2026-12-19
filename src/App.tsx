import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SalonProvider } from './store/SalonContext';
import { CampaignBanner } from './components/layout/CampaignBanner';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { MobileActionBar } from './components/layout/MobileActionBar';
import { Toast } from './components/layout/Toast';
import { IntroPreloader } from './components/common/IntroPreloader';

import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { PackagesPage } from './pages/PackagesPage';
import { BranchesPage } from './pages/BranchesPage';
import { BranchDetailPage } from './pages/BranchDetailPage';
import { VirtualStudioPage } from './pages/VirtualStudioPage';
import { ReservationsPage } from './pages/ReservationsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <SalonProvider>
      <BrowserRouter>
        <ScrollToTop />
        <IntroPreloader />
        <div className="flex min-h-screen flex-col bg-[#FAF8F4] pb-[64px] md:pb-0">
          <CampaignBanner />
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/studio" element={<VirtualStudioPage />} />
              <Route path="/virtual-studio" element={<Navigate to="/studio" replace />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/packages" element={<PackagesPage />} />
              <Route path="/branches" element={<BranchesPage />} />
              <Route path="/branches/:slug" element={<BranchDetailPage />} />
              <Route path="/gallery" element={<Navigate to="/branches" replace />} />
              <Route path="/book" element={<Navigate to="/reservations" replace />} />
              <Route path="/reservations" element={<ReservationsPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
          <Footer />
          <MobileActionBar />
          <Toast />
        </div>
      </BrowserRouter>
    </SalonProvider>
  );
}

export default App;
