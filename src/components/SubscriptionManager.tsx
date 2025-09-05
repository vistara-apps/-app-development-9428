import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usePaymentContext } from '../hooks/usePaymentContext';
import { 
  getUserUsageStats, 
  getSubscriptionPricing, 
  upgradeSubscription,
  cancelSubscription,
  processPayment,
  UsageStats 
} from '../lib/subscription';
import { 
  Crown, 
  Check, 
  X, 
  Loader2, 
  CreditCard,
  Shield,
  Zap,
  Star,
  TrendingUp,
  Lock
} from 'lucide-react';

export function SubscriptionManager() {
  const { user, updateUser } = useAuth();
  const { createSession } = usePaymentContext();
  const [usageStats, setUsageStats] = useState<UsageStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  useEffect(() => {
    if (user) {
      loadUsageStats();
    }
  }, [user]);

  const loadUsageStats = async () => {
    if (!user) return;
    
    try {
      const stats = await getUserUsageStats(user.id);
      setUsageStats(stats);
    } catch (error) {
      console.error('Error loading usage stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpgrade = async () => {
    if (!user) return;
    
    setIsProcessing(true);
    try {
      // Process payment first
      const paymentSuccess = await processPayment("$5.00");
      
      if (paymentSuccess) {
        // Upgrade subscription
        const upgradeSuccess = await upgradeSubscription(user.id);
        
        if (upgradeSuccess) {
          await updateUser({ subscriptionStatus: 'premium' });
          await loadUsageStats();
          setShowPayment(false);
        }
      }
    } catch (error) {
      console.error('Error upgrading subscription:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = async () => {
    if (!user) return;
    
    setIsProcessing(true);
    try {
      const success = await cancelSubscription(user.id);
      
      if (success) {
        await updateUser({ subscriptionStatus: 'free' });
        await loadUsageStats();
      }
    } catch (error) {
      console.error('Error canceling subscription:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const pricing = getSubscriptionPricing();

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="text-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-4" />
          <p className="text-text-secondary">Loading subscription details...</p>
        </div>
      </div>
    );
  }

  if (!usageStats) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="text-center py-12">
          <X className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-text-primary mb-2">
            Error Loading Subscription
          </h2>
          <p className="text-text-secondary">
            Unable to load subscription details. Please try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
          <Crown className="w-8 h-8 text-accent" />
          Subscription
        </h1>
        <p className="text-text-secondary">
          Manage your Dream Weaver subscription and usage
        </p>
      </div>

      {/* Current Plan */}
      <div className="bg-surface rounded-lg p-6 border border-surface">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
              {usageStats.subscriptionTier === 'premium' ? (
                <Crown className="w-5 h-5 text-accent" />
              ) : (
                <Shield className="w-5 h-5 text-text-secondary" />
              )}
              Current Plan: {usageStats.subscriptionTier === 'premium' ? 'Premium' : 'Free'}
            </h2>
            <p className="text-text-secondary">
              {usageStats.subscriptionTier === 'premium' 
                ? 'Enjoy unlimited access to all features'
                : 'Limited access to basic features'
              }
            </p>
          </div>
          
          {usageStats.subscriptionTier === 'premium' && (
            <button
              onClick={handleCancel}
              disabled={isProcessing}
              className="px-4 py-2 text-red-400 hover:text-red-300 transition-colors disabled:opacity-50"
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Cancel'}
            </button>
          )}
        </div>

        {/* Usage Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="font-semibold text-text-primary">This Month's Usage</h3>
            
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-text-secondary">Dreams Recorded</span>
                  <span className="text-text-primary">
                    {usageStats.dreamsThisMonth}
                    {usageStats.limits.maxDreamsPerMonth > 0 && 
                      ` / ${usageStats.limits.maxDreamsPerMonth}`
                    }
                  </span>
                </div>
                <div className="w-full bg-bg rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      usageStats.canAddDream ? 'bg-primary' : 'bg-red-400'
                    }`}
                    style={{ 
                      width: usageStats.limits.maxDreamsPerMonth > 0 
                        ? `${Math.min((usageStats.dreamsThisMonth / usageStats.limits.maxDreamsPerMonth) * 100, 100)}%`
                        : '100%'
                    }}
                  />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-text-secondary">AI Interpretations</span>
                  <span className="text-text-primary">
                    {usageStats.interpretationsThisMonth}
                    {usageStats.limits.maxInterpretationsPerMonth > 0 && 
                      ` / ${usageStats.limits.maxInterpretationsPerMonth}`
                    }
                  </span>
                </div>
                <div className="w-full bg-bg rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      usageStats.canRequestInterpretation ? 'bg-accent' : 'bg-red-400'
                    }`}
                    style={{ 
                      width: usageStats.limits.maxInterpretationsPerMonth > 0 
                        ? `${Math.min((usageStats.interpretationsThisMonth / usageStats.limits.maxInterpretationsPerMonth) * 100, 100)}%`
                        : '100%'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-text-primary">Available Features</h3>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                {usageStats.limits.advancedAnalytics ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <X className="w-4 h-4 text-red-400" />
                )}
                <span className="text-text-secondary text-sm">Advanced Analytics</span>
              </div>
              
              <div className="flex items-center gap-2">
                {usageStats.limits.patternInsights ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <X className="w-4 h-4 text-red-400" />
                )}
                <span className="text-text-secondary text-sm">Pattern Insights</span>
              </div>
              
              <div className="flex items-center gap-2">
                {usageStats.limits.ipfsStorage ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <X className="w-4 h-4 text-red-400" />
                )}
                <span className="text-text-secondary text-sm">IPFS Storage</span>
              </div>
              
              <div className="flex items-center gap-2">
                {usageStats.limits.prioritySupport ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <X className="w-4 h-4 text-red-400" />
                )}
                <span className="text-text-secondary text-sm">Priority Support</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Plans */}
      {usageStats.subscriptionTier === 'free' && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-text-primary">Upgrade Your Experience</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Free Plan */}
            <div className="bg-surface rounded-lg p-6 border border-surface">
              <div className="text-center mb-6">
                <h3 className="text-lg font-semibold text-text-primary mb-2">
                  {pricing.free.name}
                </h3>
                <div className="text-3xl font-bold text-text-primary mb-1">
                  {pricing.free.price}
                </div>
                <p className="text-text-secondary text-sm">{pricing.free.period}</p>
              </div>
              
              <ul className="space-y-3 mb-6">
                {pricing.free.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                    <span className="text-text-secondary text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <button 
                disabled
                className="w-full py-3 px-4 bg-surface border border-surface rounded-lg text-text-secondary cursor-not-allowed"
              >
                Current Plan
              </button>
            </div>

            {/* Premium Plan */}
            <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg p-6 border border-primary/20 relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-primary text-white px-3 py-1 rounded-full text-xs font-medium">
                  Recommended
                </span>
              </div>
              
              <div className="text-center mb-6">
                <h3 className="text-lg font-semibold text-text-primary mb-2 flex items-center justify-center gap-2">
                  <Crown className="w-5 h-5 text-accent" />
                  {pricing.premium.name}
                </h3>
                <div className="text-3xl font-bold text-text-primary mb-1">
                  {pricing.premium.price}
                </div>
                <p className="text-text-secondary text-sm">{pricing.premium.period}</p>
              </div>
              
              <ul className="space-y-3 mb-6">
                {pricing.premium.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                    <span className="text-text-secondary text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <button
                onClick={() => setShowPayment(true)}
                disabled={isProcessing}
                className="w-full py-3 px-4 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    Upgrade Now
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-surface rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              Upgrade to Premium
            </h3>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between">
                <span className="text-text-secondary">Premium Subscription</span>
                <span className="text-text-primary font-medium">$5.00/month</span>
              </div>
              
              <div className="border-t border-surface pt-4">
                <div className="flex justify-between font-semibold">
                  <span className="text-text-primary">Total</span>
                  <span className="text-text-primary">$5.00</span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowPayment(false)}
                disabled={isProcessing}
                className="flex-1 py-2 px-4 border border-surface rounded-lg text-text-secondary hover:text-text-primary transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              
              <button
                onClick={handleUpgrade}
                disabled={isProcessing}
                className="flex-1 py-2 px-4 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    Pay Now
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
