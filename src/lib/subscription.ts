import { supabase } from './supabase';
import { usePaymentContext } from '../hooks/usePaymentContext';

export type SubscriptionTier = 'free' | 'premium';

export interface SubscriptionLimits {
  maxDreamsPerMonth: number;
  maxInterpretationsPerMonth: number;
  advancedAnalytics: boolean;
  patternInsights: boolean;
  ipfsStorage: boolean;
  prioritySupport: boolean;
}

export const SUBSCRIPTION_LIMITS: Record<SubscriptionTier, SubscriptionLimits> = {
  free: {
    maxDreamsPerMonth: 10,
    maxInterpretationsPerMonth: 5,
    advancedAnalytics: false,
    patternInsights: false,
    ipfsStorage: false,
    prioritySupport: false,
  },
  premium: {
    maxDreamsPerMonth: -1, // unlimited
    maxInterpretationsPerMonth: -1, // unlimited
    advancedAnalytics: true,
    patternInsights: true,
    ipfsStorage: true,
    prioritySupport: true,
  },
};

export interface UsageStats {
  dreamsThisMonth: number;
  interpretationsThisMonth: number;
  subscriptionTier: SubscriptionTier;
  limits: SubscriptionLimits;
  canAddDream: boolean;
  canRequestInterpretation: boolean;
}

export const getUserUsageStats = async (userId: string): Promise<UsageStats> => {
  try {
    // Get user's subscription status
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('subscription_status')
      .eq('id', userId)
      .single();

    if (userError) throw userError;

    const subscriptionTier = (user.subscription_status as SubscriptionTier) || 'free';
    const limits = SUBSCRIPTION_LIMITS[subscriptionTier];

    // Get current month's usage
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const { data: dreams, error: dreamsError } = await supabase
      .from('dreams')
      .select('id, interpreted_text')
      .eq('user_id', userId)
      .gte('created_at', startOfMonth.toISOString());

    if (dreamsError) throw dreamsError;

    const dreamsThisMonth = dreams?.length || 0;
    const interpretationsThisMonth = dreams?.filter(d => d.interpreted_text).length || 0;

    return {
      dreamsThisMonth,
      interpretationsThisMonth,
      subscriptionTier,
      limits,
      canAddDream: limits.maxDreamsPerMonth === -1 || dreamsThisMonth < limits.maxDreamsPerMonth,
      canRequestInterpretation: limits.maxInterpretationsPerMonth === -1 || interpretationsThisMonth < limits.maxInterpretationsPerMonth,
    };
  } catch (error) {
    console.error('Error getting usage stats:', error);
    // Return safe defaults
    return {
      dreamsThisMonth: 0,
      interpretationsThisMonth: 0,
      subscriptionTier: 'free',
      limits: SUBSCRIPTION_LIMITS.free,
      canAddDream: true,
      canRequestInterpretation: true,
    };
  }
};

export const checkFeatureAccess = (
  subscriptionTier: SubscriptionTier,
  feature: keyof SubscriptionLimits
): boolean => {
  return SUBSCRIPTION_LIMITS[subscriptionTier][feature] as boolean;
};

export const upgradeSubscription = async (userId: string): Promise<boolean> => {
  try {
    // Update user's subscription status
    const { error } = await supabase
      .from('users')
      .update({ 
        subscription_status: 'premium',
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error upgrading subscription:', error);
    return false;
  }
};

export const cancelSubscription = async (userId: string): Promise<boolean> => {
  try {
    // Downgrade user's subscription status
    const { error } = await supabase
      .from('users')
      .update({ 
        subscription_status: 'free',
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error canceling subscription:', error);
    return false;
  }
};

export const processPayment = async (amount: string = "$5.00"): Promise<boolean> => {
  try {
    // This would integrate with the x402 payment system
    // For now, we'll simulate a successful payment
    console.log(`Processing payment of ${amount}...`);
    
    // In a real implementation, this would:
    // 1. Create a payment session with x402
    // 2. Handle the payment flow
    // 3. Verify payment completion
    // 4. Update user's subscription status
    
    return true;
  } catch (error) {
    console.error('Error processing payment:', error);
    return false;
  }
};

export const getSubscriptionPricing = () => {
  return {
    free: {
      name: 'Free',
      price: '$0',
      period: 'forever',
      features: [
        'Up to 10 dreams per month',
        'Up to 5 AI interpretations per month',
        'Basic dream journal',
        'Simple emotion tracking',
      ],
    },
    premium: {
      name: 'Premium',
      price: '$5',
      period: 'per month',
      features: [
        'Unlimited dreams',
        'Unlimited AI interpretations',
        'Advanced pattern analysis',
        'IPFS encrypted storage',
        'Detailed insights & analytics',
        'Priority support',
        'Export capabilities',
      ],
    },
  };
};

export const validateSubscriptionAccess = async (
  userId: string,
  action: 'add_dream' | 'request_interpretation' | 'advanced_analytics' | 'pattern_insights' | 'ipfs_storage'
): Promise<{ allowed: boolean; reason?: string }> => {
  try {
    const stats = await getUserUsageStats(userId);
    
    switch (action) {
      case 'add_dream':
        if (!stats.canAddDream) {
          return {
            allowed: false,
            reason: `You've reached your monthly limit of ${stats.limits.maxDreamsPerMonth} dreams. Upgrade to Premium for unlimited dreams.`,
          };
        }
        break;
        
      case 'request_interpretation':
        if (!stats.canRequestInterpretation) {
          return {
            allowed: false,
            reason: `You've reached your monthly limit of ${stats.limits.maxInterpretationsPerMonth} interpretations. Upgrade to Premium for unlimited interpretations.`,
          };
        }
        break;
        
      case 'advanced_analytics':
        if (!stats.limits.advancedAnalytics) {
          return {
            allowed: false,
            reason: 'Advanced analytics are only available with Premium subscription.',
          };
        }
        break;
        
      case 'pattern_insights':
        if (!stats.limits.patternInsights) {
          return {
            allowed: false,
            reason: 'Pattern insights are only available with Premium subscription.',
          };
        }
        break;
        
      case 'ipfs_storage':
        if (!stats.limits.ipfsStorage) {
          return {
            allowed: false,
            reason: 'IPFS encrypted storage is only available with Premium subscription.',
          };
        }
        break;
    }
    
    return { allowed: true };
  } catch (error) {
    console.error('Error validating subscription access:', error);
    return { allowed: true }; // Fail open for better UX
  }
};
