import { useState } from 'react';
import { usePaymentContext } from '../hooks/usePaymentContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  TrendingUp, 
  Zap, 
  Crown,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

interface InsightCardProps {
  type?: 'pattern' | 'upgrade';
  title: string;
  content: string;
  actionText?: string;
  onAction?: () => void;
}

export function InsightCard({ 
  type = 'pattern', 
  title, 
  content, 
  actionText,
  onAction 
}: InsightCardProps) {
  const [paid, setPaid] = useState(false);
  const { createSession } = usePaymentContext();
  const { updateUser } = useAuth();

  const handleUpgrade = async () => {
    try {
      await createSession();
      await updateUser({ subscriptionStatus: 'premium' });
      setPaid(true);
    } catch (error) {
      console.error('Payment failed:', error);
    }
  };

  const icon = type === 'upgrade' ? <Crown className="w-5 h-5" /> : <TrendingUp className="w-5 h-5" />;
  const accentColor = type === 'upgrade' ? 'text-yellow-400' : 'text-accent';
  const bgColor = type === 'upgrade' ? 'bg-yellow-400/10' : 'bg-accent/10';

  return (
    <div className={`card p-6 border-l-4 ${type === 'upgrade' ? 'border-yellow-400' : 'border-accent'}`}>
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-md ${bgColor}`}>
              <div className={accentColor}>
                {icon}
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-text-primary">{title}</h3>
              <p className="text-text-secondary text-sm mt-1">{content}</p>
            </div>
          </div>
          
          {actionText && (
            <button
              onClick={type === 'upgrade' ? handleUpgrade : onAction}
              className={`
                flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium
                transition-colors duration-200
                ${type === 'upgrade' 
                  ? 'bg-yellow-400 hover:bg-yellow-500 text-bg' 
                  : 'bg-accent hover:bg-accent/90 text-bg'
                }
              `}
            >
              <span>{actionText}</span>
              {paid ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {type === 'upgrade' && paid && (
          <div className="bg-green-500/10 border border-green-500/20 rounded-md p-3">
            <div className="flex items-center space-x-2 text-green-400">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Premium activated! Enjoy unlimited features.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
