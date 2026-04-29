import { useEffect, useState } from 'react';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { HowItWorks } from './components/HowItWorks';
import { TrustSection } from './components/TrustSection';
import { Dashboard } from './components/Dashboard';
import { WorkerDashboard } from './components/WorkerDashboard';
import { BookingFlow } from './components/BookingFlow';
import { ChatSupport } from './components/ChatSupport';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { UserProfile } from './components/UserProfile';
import { WorkerProfile } from './components/WorkerProfile';
import { AboutUs } from './components/AboutUs';
import fixitLogo from './imports/FixIT-logo-removebg-preview.png';

type ViewType = 'home' | 'dashboard' | 'worker-dashboard' | 'booking' | 'profile' | 'worker-profile' | 'about';
type CurrentUser = {
  id?: number;
  name?: string;
  email?: string;
  role?: string;
  phone?: string;
  address?: string;
  profession?: string;
  avatar_url?: string;
  experience?: string;
  hourly_rate?: string;
  location?: string;
  specializations?: string[];
  certifications?: string[];
  notification_prefs?: { email?: boolean; sms?: boolean; whatsapp?: boolean };
};

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [userType, setUserType] = useState<'user' | 'worker' | null>(null);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const authStorageKey = 'fixit-auth-session';

  useEffect(() => {
    document.title = 'FixIT | Smart Home Services';

    let favicon = document.querySelector("link[rel='icon']") as HTMLLinkElement | null;
    if (!favicon) {
      favicon = document.createElement('link');
      favicon.rel = 'icon';
      document.head.appendChild(favicon);
    }

    favicon.type = 'image/png';
    favicon.href = fixitLogo;
  }, []);

  useEffect(() => {
    const savedSession = window.localStorage.getItem(authStorageKey);
    if (!savedSession) return;

    try {
      const parsed = JSON.parse(savedSession) as {
        userType: 'user' | 'worker' | null;
        currentUser: CurrentUser | null;
        isAuthenticated: boolean;
      };

      if (!parsed?.isAuthenticated || !parsed?.currentUser) return;

      setUserType(parsed.userType);
      setCurrentUser(parsed.currentUser);
      setIsAuthenticated(true);
      setCurrentView(parsed.userType === 'worker' ? 'worker-dashboard' : 'dashboard');
    } catch (error) {
      window.localStorage.removeItem(authStorageKey);
    }
  }, []);

  const handleLogin = (type: 'user' | 'worker', user?: CurrentUser) => {
    const normalizedRole = user?.role?.toString().toLowerCase();
    const resolvedType = normalizedRole === 'worker' || normalizedRole === 'professional' ? 'worker' : 'user';
    const finalType = normalizedRole ? resolvedType : type;
    setUserType(finalType);
    setCurrentUser({ ...user, role: finalType });
    setIsAuthenticated(true);
    setAuthModalOpen(false);
    if (finalType === 'user') {
      setCurrentView('dashboard');
    } else {
      setCurrentView('worker-dashboard');
    }
  };

  const handleLogout = () => {
    setUserType(null);
    setCurrentUser(null);
    setIsAuthenticated(false);
    setCurrentView('home');
    window.localStorage.removeItem(authStorageKey);
  };

  const openAuth = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleUserUpdated = (updatedUser: CurrentUser) => {
    setCurrentUser((prev) => ({ ...prev, ...updatedUser }));
  };

  useEffect(() => {
    if (!isAuthenticated || !currentUser || !userType) return;

    window.localStorage.setItem(
      authStorageKey,
      JSON.stringify({
        userType,
        currentUser,
        isAuthenticated: true,
      })
    );
  }, [currentUser, isAuthenticated, userType]);

  return (
    <ThemeProvider>
      <LanguageProvider>
        <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors">
          <Header 
            currentView={currentView} 
            onNavigate={setCurrentView}
            isAuthenticated={isAuthenticated}
            userType={userType}
            onLogout={handleLogout}
            onLogin={() => openAuth('login')}
          />
          
          {currentView === 'home' && (
            <>
              <Hero onBookWorker={() => isAuthenticated ? setCurrentView('booking') : openAuth('login')} />
              <Services onBookNow={() => isAuthenticated ? setCurrentView('booking') : openAuth('login')} />
              <HowItWorks />
              <TrustSection />
            </>
          )}
          
          {currentView === 'about' && <AboutUs />}
          
          {currentView === 'dashboard' && userType === 'user' && (
            <Dashboard 
              userId={currentUser?.id}
              onBookNew={() => setCurrentView('booking')}
              onViewProfile={() => setCurrentView('profile')}
            />
          )}
          
          {currentView === 'worker-dashboard' && userType === 'worker' && (
            <WorkerDashboard onViewProfile={() => setCurrentView('worker-profile')} workerId={currentUser?.id} />
          )}
          
          {currentView === 'profile' && userType === 'user' && (
            <UserProfile
              onBack={() => setCurrentView('dashboard')}
              userId={currentUser?.id}
              onProfileUpdated={handleUserUpdated}
            />
          )}
          
          {currentView === 'worker-profile' && userType === 'worker' && (
            <WorkerProfile
              onBack={() => setCurrentView('worker-dashboard')}
              workerId={currentUser?.id}
              onProfileUpdated={handleUserUpdated}
            />
          )}
          
          {currentView === 'booking' && isAuthenticated && userType === 'user' && (
            <BookingFlow onComplete={() => setCurrentView('dashboard')} userId={currentUser?.id} />
          )}
          
          <Footer 
            onOpenChat={() => setIsChatOpen(true)}
            onNavigate={setCurrentView}
          />
          
          <ChatSupport 
            isOpen={isChatOpen} 
            onClose={() => setIsChatOpen(false)} 
            onOpen={() => setIsChatOpen(true)}
          />
          
          <AuthModal
            isOpen={authModalOpen}
            onClose={() => setAuthModalOpen(false)}
            mode={authMode}
            onModeChange={setAuthMode}
            onLogin={handleLogin}
          />
        </div>
      </LanguageProvider>
    </ThemeProvider>
  );
}
