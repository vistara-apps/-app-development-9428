import { useState } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { 
  Home, 
  Plus, 
  BookOpen, 
  Settings, 
  Moon, 
  Star,
  Menu,
  X,
  Brain,
  Crown
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'new-dream', label: 'New Dream', icon: Plus },
  { id: 'dreams', label: 'My Dreams', icon: BookOpen },
  { id: 'insights', label: 'Pattern Insights', icon: Brain },
  { id: 'subscription', label: 'Subscription', icon: Crown },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleMenuClick = (viewId: string) => {
    onViewChange(viewId);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={toggleMobileMenu}
          className="p-2 bg-surface rounded-md shadow-card"
        >
          {isMobileMenuOpen ? (
            <X className="w-5 h-5 text-text-primary" />
          ) : (
            <Menu className="w-5 h-5 text-text-primary" />
          )}
        </button>
      </div>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={toggleMobileMenu}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-40
        w-64 bg-surface border-r border-surface transform transition-transform duration-200
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-surface">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Moon className="w-8 h-8 text-accent" />
                <Star className="w-3 h-3 text-primary absolute -top-0.5 -right-0.5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-text-primary">Dream Weaver</h1>
                <p className="text-xs text-text-secondary">Your inner world</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => handleMenuClick(item.id)}
                  className={`
                    w-full flex items-center space-x-3 px-4 py-3 rounded-md
                    transition-colors duration-200 text-left
                    ${isActive 
                      ? 'bg-primary text-white' 
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface/50'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-surface">
            <div className="text-center">
              <ConnectButton />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
