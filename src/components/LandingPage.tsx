import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Brain, Shield, Sparkles, Moon, Star, Zap } from 'lucide-react';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Logo and Title */}
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-center space-x-3">
              <div className="relative">
                <Moon className="w-12 h-12 text-accent" />
                <Star className="w-4 h-4 text-primary absolute -top-1 -right-1 animate-pulse" />
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-gradient">
                Dream Weaver
              </h1>
            </div>
            <p className="text-xl md:text-2xl text-text-secondary max-w-2xl mx-auto">
              Unlock your inner world, one dream at a time
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-12 animate-slide-up">
            <FeatureCard
              icon={<Brain className="w-8 h-8 text-accent" />}
              title="AI Interpretation"
              description="Advanced AI analyzes your dreams to reveal hidden meanings and patterns"
            />
            <FeatureCard
              icon={<Shield className="w-8 h-8 text-primary" />}
              title="Privacy First"
              description="End-to-end encrypted storage ensures your dreams stay private and secure"
            />
            <FeatureCard
              icon={<Sparkles className="w-8 h-8 text-accent" />}
              title="Pattern Tracking"
              description="Discover recurring themes and connect dreams to your waking life"
            />
          </div>

          {/* CTA Section */}
          <div className="space-y-6 mt-12">
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-text-primary">
                Ready to explore your subconscious?
              </h2>
              <p className="text-text-secondary">
                Connect your wallet to start your dream journey
              </p>
            </div>
            
            <div className="flex justify-center">
              <ConnectButton />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mt-12 p-6 card">
            <StatItem number="1,215" label="Dreams Analyzed" />
            <StatItem number="89%" label="User Satisfaction" />
            <StatItem number="24/7" label="AI Available" />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-surface">
        <div className="max-w-4xl mx-auto text-center text-text-secondary text-sm">
          <p>Built on Base • Powered by AI • Secured by Encryption</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="card p-6 text-center space-y-4 hover:bg-surface/80 transition-colors duration-200">
      <div className="flex justify-center">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
      <p className="text-text-secondary text-sm leading-relaxed">{description}</p>
    </div>
  );
}

function StatItem({ number, label }: { number: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-xl font-bold text-accent">{number}</div>
      <div className="text-xs text-text-secondary">{label}</div>
    </div>
  );
}