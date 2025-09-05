import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Dashboard } from './Dashboard';
import { DreamEntryForm } from './DreamEntryForm';
import { DreamList } from './DreamList';
import { ProfileSettings } from './ProfileSettings';
import { PatternInsights } from './PatternInsights';
import { SubscriptionManager } from './SubscriptionManager';

type View = 'dashboard' | 'new-dream' | 'dreams' | 'insights' | 'subscription' | 'settings';

export function AppShell() {
  const [currentView, setCurrentView] = useState<View>('dashboard');

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'new-dream':
        return <DreamEntryForm onSave={() => setCurrentView('dreams')} />;
      case 'dreams':
        return <DreamList />;
      case 'insights':
        return <PatternInsights />;
      case 'subscription':
        return <SubscriptionManager />;
      case 'settings':
        return <ProfileSettings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-bg flex">
      {/* Sidebar */}
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen lg:ml-64">
        <main className="flex-1 p-4 lg:p-8">
          <div className="max-w-6xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}
