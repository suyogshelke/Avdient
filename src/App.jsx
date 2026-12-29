import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'motion/react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import Button from './components/Button';
import Home from './pages/Home';

const Services = lazy(() => import('./pages/Services'));
const OurWork = lazy(() => import('./pages/OurWork'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const TrackEnquiry = lazy(() => import('./pages/TrackEnquiry'));
const OwnerPortal = lazy(() => import('./pages/OwnerPortal'));

function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 pt-28 text-center">
      <span className="glass-pill rounded-full px-3.5 py-1 font-mono text-xs font-semibold text-blue-700">
        404 · Route Not Found
      </span>
      <h1 className="mt-4 font-display text-4xl font-extrabold text-slate-950">
        This coordinate does not exist.
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        Return to the AVDIENT overview or explore our services and case studies.
      </p>
      <div className="mt-6">
        <Button to="/" variant="primary" size="md">
          Back to Home
        </Button>
      </div>
    </div>
  );
}

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center pt-28">
      <div className="glass-pill rounded-full px-5 py-2 font-mono text-xs font-semibold text-blue-700">
        Loading view...
      </div>
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <Suspense fallback={<PageLoader />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/work" element={<OurWork />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/track" element={<TrackEnquiry />} />
          <Route path="/owner" element={<OwnerPortal />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col bg-white text-slate-950">
          <Navbar />
          <main className="flex-1">
            <AnimatedRoutes />
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </MotionConfig>
  );
}

