import { useState, useEffect } from 'react';
import { useDream } from '../contexts/DreamContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  generatePatternInsights, 
  generateAIPatternAnalysis,
  PatternInsight,
  analyzeDreamPatterns 
} from '../lib/patternAnalysis';
import { validateSubscriptionAccess } from '../lib/subscription';
import { 
  TrendingUp, 
  Brain, 
  Clock, 
  Heart, 
  Zap, 
  Lock,
  Loader2,
  BarChart3,
  Eye,
  Calendar
} from 'lucide-react';

export function PatternInsights() {
  const { dreams } = useDream();
  const { user } = useAuth();
  const [insights, setInsights] = useState<PatternInsight[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasAccess, setHasAccess] = useState(false);
  const [accessMessage, setAccessMessage] = useState('');

  useEffect(() => {
    checkAccess();
  }, [user]);

  useEffect(() => {
    if (hasAccess && dreams.length > 0) {
      loadInsights();
    }
  }, [hasAccess, dreams]);

  const checkAccess = async () => {
    if (!user) return;

    const access = await validateSubscriptionAccess(user.id, 'pattern_insights');
    setHasAccess(access.allowed);
    if (!access.allowed) {
      setAccessMessage(access.reason || 'Pattern insights require Premium subscription');
    }
  };

  const loadInsights = async () => {
    setIsLoading(true);
    try {
      const [patternInsights, aiAnalysisResult] = await Promise.all([
        generatePatternInsights(dreams),
        generateAIPatternAnalysis(dreams),
      ]);
      
      setInsights(patternInsights);
      setAiAnalysis(aiAnalysisResult);
    } catch (error) {
      console.error('Error loading insights:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getInsightIcon = (type: PatternInsight['type']) => {
    switch (type) {
      case 'recurring_symbol':
        return <Eye className="w-5 h-5" />;
      case 'emotional_pattern':
        return <Heart className="w-5 h-5" />;
      case 'temporal_pattern':
        return <Clock className="w-5 h-5" />;
      case 'theme_evolution':
        return <TrendingUp className="w-5 h-5" />;
      default:
        return <Brain className="w-5 h-5" />;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-400';
    if (confidence >= 0.6) return 'text-yellow-400';
    return 'text-orange-400';
  };

  if (!hasAccess) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="text-center py-12">
          <Lock className="w-16 h-16 text-text-secondary mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-text-primary mb-2">
            Premium Feature
          </h2>
          <p className="text-text-secondary mb-6 max-w-md mx-auto">
            {accessMessage}
          </p>
          <button className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-lg font-medium transition-colors">
            Upgrade to Premium
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="text-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-4" />
          <p className="text-text-secondary">Analyzing your dream patterns...</p>
        </div>
      </div>
    );
  }

  if (dreams.length < 3) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="text-center py-12">
          <BarChart3 className="w-16 h-16 text-text-secondary mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-text-primary mb-2">
            Not Enough Data Yet
          </h2>
          <p className="text-text-secondary mb-6 max-w-md mx-auto">
            Record at least 3 dreams to unlock pattern insights and AI analysis.
          </p>
        </div>
      </div>
    );
  }

  const patterns = analyzeDreamPatterns(dreams);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
          <Brain className="w-8 h-8 text-primary" />
          Pattern Insights
        </h1>
        <p className="text-text-secondary">
          AI-powered analysis of your dream patterns and recurring themes
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-surface rounded-lg p-4 border border-surface">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-secondary text-sm">Total Dreams</p>
              <p className="text-2xl font-bold text-text-primary">{dreams.length}</p>
            </div>
            <Calendar className="w-8 h-8 text-primary" />
          </div>
        </div>
        
        <div className="bg-surface rounded-lg p-4 border border-surface">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-secondary text-sm">Unique Emotions</p>
              <p className="text-2xl font-bold text-text-primary">
                {Object.keys(patterns.emotions).length}
              </p>
            </div>
            <Heart className="w-8 h-8 text-accent" />
          </div>
        </div>
        
        <div className="bg-surface rounded-lg p-4 border border-surface">
          <div>
            <p className="text-text-secondary text-sm">Common Symbols</p>
            <p className="text-2xl font-bold text-text-primary">
              {Object.keys(patterns.symbols).length}
            </p>
          </div>
        </div>
        
        <div className="bg-surface rounded-lg p-4 border border-surface">
          <div>
            <p className="text-text-secondary text-sm">Themes</p>
            <p className="text-2xl font-bold text-text-primary">
              {Object.keys(patterns.themes).length}
            </p>
          </div>
        </div>
      </div>

      {/* Pattern Insights */}
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-text-primary">Key Insights</h2>
        
        <div className="grid gap-6">
          {insights.map((insight, index) => (
            <div key={index} className="bg-surface rounded-lg p-6 border border-surface">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 p-2 bg-primary/10 rounded-lg">
                  {getInsightIcon(insight.type)}
                </div>
                
                <div className="flex-1 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-text-primary">
                      {insight.title}
                    </h3>
                    <span className={`text-sm font-medium ${getConfidenceColor(insight.confidence)}`}>
                      {Math.round(insight.confidence * 100)}% confidence
                    </span>
                  </div>
                  
                  <p className="text-text-secondary">
                    {insight.description}
                  </p>
                  
                  <div className="bg-bg/50 rounded-lg p-4">
                    <p className="text-sm text-text-secondary mb-2">💡 Actionable Insight:</p>
                    <p className="text-sm text-text-primary">
                      {insight.actionableInsight}
                    </p>
                  </div>
                  
                  <div className="text-xs text-text-secondary">
                    Related to {insight.relatedDreams.length} dream{insight.relatedDreams.length !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Analysis */}
      {aiAnalysis && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
            <Zap className="w-5 h-5 text-accent" />
            AI Pattern Analysis
          </h2>
          
          <div className="bg-surface rounded-lg p-6 border border-surface">
            <div className="prose prose-invert max-w-none">
              <div className="whitespace-pre-wrap text-text-secondary leading-relaxed">
                {aiAnalysis}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pattern Breakdown */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Top Emotions */}
        <div className="bg-surface rounded-lg p-6 border border-surface">
          <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-accent" />
            Most Common Emotions
          </h3>
          <div className="space-y-3">
            {Object.entries(patterns.emotions)
              .sort(([_, a], [__, b]) => b - a)
              .slice(0, 5)
              .map(([emotion, count]) => (
                <div key={emotion} className="flex items-center justify-between">
                  <span className="text-text-primary capitalize">{emotion}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 bg-bg rounded-full h-2">
                      <div 
                        className="bg-accent h-2 rounded-full"
                        style={{ width: `${(count / dreams.length) * 100}%` }}
                      />
                    </div>
                    <span className="text-text-secondary text-sm">{count}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Top Symbols */}
        <div className="bg-surface rounded-lg p-6 border border-surface">
          <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" />
            Recurring Symbols
          </h3>
          <div className="space-y-3">
            {Object.entries(patterns.symbols)
              .sort(([_, a], [__, b]) => b - a)
              .slice(0, 5)
              .map(([symbol, count]) => (
                <div key={symbol} className="flex items-center justify-between">
                  <span className="text-text-primary capitalize">{symbol}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 bg-bg rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full"
                        style={{ width: `${(count / dreams.length) * 100}%` }}
                      />
                    </div>
                    <span className="text-text-secondary text-sm">{count}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
