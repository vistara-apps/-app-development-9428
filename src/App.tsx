import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { AppShell } from './components/AppShell';
import { LandingPage } from './components/LandingPage';
import { OnboardingCarousel } from './components/OnboardingCarousel';
import { DreamProvider } from './contexts/DreamContext';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/AuthContext';

function AppContent() {
  const { isConnected } = useAccount();
  const { user, isLoading } = useAuth();
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    if (isConnected && user && !user.onboarded) {
      setShowOnboarding(true);
    }
  }, [isConnected, user]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="animate-pulse-slow">
          <div className="w-16 h-16 bg-primary rounded-full"></div>
        </div>
      </div>
    );
  }

  if (!isConnected || !user) {
    return <LandingPage />;
  }

  if (showOnboarding) {
    return (
      <OnboardingCarousel
        onComplete={() => setShowOnboarding(false)}
      />
    );
  }

  return <AppShell />;
}

function App() {
  return (
    <AuthProvider>
      <DreamProvider>
        <AppContent />
      </DreamProvider>
    </AuthProvider>
  );
}

export default App;
