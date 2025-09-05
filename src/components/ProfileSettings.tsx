import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { 
  User, 
  Shield, 
  Zap, 
  Bell,
  Moon,
  Save,
  Crown
} from 'lucide-react';

export function ProfileSettings() {
  const { user, updateUser } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [dreamReminders, setDreamReminders] = useState(true);

  const handleSavePreferences = async () => {
    // In a real app, you'd save these preferences to the database
    console.log('Saving preferences:', { notifications, dreamReminders });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-text-primary">Settings</h1>
        <p className="text-text-secondary">
          Manage your profile and preferences
        </p>
      </div>

      {/* Profile Section */}
      <div className="card p-6 space-y-4">
        <h2 className="text-xl font-semibold text-text-primary flex items-center">
          <User className="w-5 h-5 mr-2" />
          Profile
        </h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-surface/50 rounded-md">
            <div>
              <p className="font-medium text-text-primary">Wallet Address</p>
              <p className="text-sm text-text-secondary">
                {user?.address ? `${user.address.slice(0, 6)}...${user.address.slice(-4)}` : 'Not connected'}
              </p>
            </div>
            <ConnectButton />
          </div>
          
          <div className="flex items-center justify-between p-4 bg-surface/50 rounded-md">
            <div>
              <p className="font-medium text-text-primary">Account Type</p>
              <p className="text-sm text-text-secondary flex items-center">
                {user?.subscriptionStatus === 'premium' ? (
                  <>
                    <Crown className="w-4 h-4 mr-1 text-yellow-400" />
                    Premium
                  </>
                ) : (
                  'Free'
                )}
              </p>
            </div>
            {user?.subscriptionStatus === 'free' && (
              <button className="btn-accent text-sm">
                Upgrade
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Privacy Settings */}
      <div className="card p-6 space-y-4">
        <h2 className="text-xl font-semibold text-text-primary flex items-center">
          <Shield className="w-5 h-5 mr-2" />
          Privacy & Security
        </h2>
        
        <div className="space-y-4">
          <div className="p-4 bg-surface/50 rounded-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-text-primary">End-to-End Encryption</p>
                <p className="text-sm text-text-secondary">Your dreams are encrypted before storage</p>
              </div>
              <div className="w-4 h-4 bg-green-500 rounded-full"></div>
            </div>
          </div>
          
          <div className="p-4 bg-surface/50 rounded-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-text-primary">IPFS Storage</p>
                <p className="text-sm text-text-secondary">Dreams stored on decentralized network</p>
              </div>
              <div className="w-4 h-4 bg-green-500 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="card p-6 space-y-4">
        <h2 className="text-xl font-semibold text-text-primary flex items-center">
          <Bell className="w-5 h-5 mr-2" />
          Notifications
        </h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-text-primary">Dream Analysis Updates</p>
              <p className="text-sm text-text-secondary">Get notified when AI completes dream interpretation</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => setNotifications(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-surface peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
            </label>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-text-primary">Dream Recording Reminders</p>
              <p className="text-sm text-text-secondary">Daily reminders to record your dreams</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={dreamReminders}
                onChange={(e) => setDreamReminders(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-surface peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
            </label>
          </div>
        </div>
        
        <button
          onClick={handleSavePreferences}
          className="btn-primary flex items-center"
        >
          <Save className="w-4 h-4 mr-2" />
          Save Preferences
        </button>
      </div>

      {/* App Info */}
      <div className="card p-6 space-y-4">
        <h2 className="text-xl font-semibold text-text-primary">About Dream Weaver</h2>
        <div className="space-y-2 text-sm text-text-secondary">
          <p>Version 1.0.0</p>
          <p>Built on Base • Powered by AI • Privacy-First</p>
          <p>Your dreams, your data, your insights.</p>
        </div>
      </div>
    </div>
  );
}
