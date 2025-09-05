import { useDream } from '../contexts/DreamContext';
import { useAuth } from '../hooks/useAuth';
import { InsightCard } from './InsightCard';
import { 
  Calendar, 
  TrendingUp, 
  Brain, 
  Moon,
  Star,
  Zap
} from 'lucide-react';
import { format, subDays, isAfter } from 'date-fns';

export function Dashboard() {
  const { dreams } = useDream();
  const { user } = useAuth();

  // Calculate statistics
  const totalDreams = dreams.length;
  const recentDreams = dreams.filter(dream => 
    isAfter(new Date(dream.timestamp), subDays(new Date(), 7))
  ).length;
  
  const interpretedDreams = dreams.filter(dream => dream.interpretedText).length;
  const interpretationRate = totalDreams > 0 ? Math.round((interpretedDreams / totalDreams) * 100) : 0;

  // Get most common emotions and tags
  const allEmotions = dreams.flatMap(dream => dream.emotions);
  const allTags = dreams.flatMap(dream => dream.tags);
  
  const topEmotions = getTopItems(allEmotions, 3);
  const topTags = getTopItems(allTags, 3);

  const recentDreamsList = dreams.slice(0, 3);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-text-primary">
          Welcome back to your dream world
        </h1>
        <p className="text-text-secondary">
          {format(new Date(), "EEEE, MMMM do, yyyy")}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<Moon className="w-6 h-6 text-accent" />}
          title="Total Dreams"
          value={totalDreams.toString()}
          subtitle="Dreams recorded"
        />
        <StatCard
          icon={<Calendar className="w-6 h-6 text-primary" />}
          title="This Week"
          value={recentDreams.toString()}
          subtitle="New dreams"
        />
        <StatCard
          icon={<Brain className="w-6 h-6 text-accent" />}
          title="Interpreted"
          value={`${interpretationRate}%`}
          subtitle="Analysis complete"
        />
        <StatCard
          icon={<TrendingUp className="w-6 h-6 text-primary" />}
          title="Insights"
          value="12"
          subtitle="Patterns found"
        />
      </div>

      {/* Insights Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Dreams */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-text-primary mb-4 flex items-center">
            <Star className="w-5 h-5 text-accent mr-2" />
            Recent Dreams
          </h2>
          <div className="space-y-3">
            {recentDreamsList.length > 0 ? (
              recentDreamsList.map((dream) => (
                <div key={dream.id} className="border-l-4 border-accent pl-4 py-2">
                  <h3 className="font-medium text-text-primary">{dream.title}</h3>
                  <p className="text-sm text-text-secondary">
                    {format(new Date(dream.timestamp), "MMM dd, hh:mm a")}
                  </p>
                  <p className="text-sm text-text-secondary mt-1 line-clamp-2">
                    {dream.rawText.substring(0, 100)}...
                  </p>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-text-secondary">
                <Moon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No dreams recorded yet</p>
                <p className="text-sm">Start by recording your first dream!</p>
              </div>
            )}
          </div>
        </div>

        {/* Pattern Insights */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-text-primary mb-4 flex items-center">
            <Zap className="w-5 h-5 text-primary mr-2" />
            Pattern Insights
          </h2>
          <div className="space-y-4">
            {topEmotions.length > 0 && (
              <div>
                <h3 className="font-medium text-text-primary mb-2">Common Emotions</h3>
                <div className="flex flex-wrap gap-2">
                  {topEmotions.map((emotion, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-accent/20 text-accent rounded-full text-sm"
                    >
                      {emotion}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {topTags.length > 0 && (
              <div>
                <h3 className="font-medium text-text-primary mb-2">Common Themes</h3>
                <div className="flex flex-wrap gap-2">
                  {topTags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {topEmotions.length === 0 && topTags.length === 0 && (
              <div className="text-center py-8 text-text-secondary">
                <Brain className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No patterns detected yet</p>
                <p className="text-sm">Record more dreams to see insights!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Subscription Status */}
      {user?.subscriptionStatus === 'free' && (
        <InsightCard
          type="upgrade"
          title="Unlock Premium Features"
          content="Get unlimited AI interpretations, advanced pattern analysis, and priority support."
          actionText="Upgrade to Premium"
        />
      )}
    </div>
  );
}

function StatCard({ icon, title, value, subtitle }: {
  icon: React.ReactNode;
  title: string;
  value: string;
  subtitle: string;
}) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-text-secondary text-sm">{title}</p>
          <p className="text-2xl font-bold text-text-primary">{value}</p>
          <p className="text-text-secondary text-xs">{subtitle}</p>
        </div>
        <div className="opacity-80">
          {icon}
        </div>
      </div>
    </div>
  );
}

function getTopItems(items: string[], limit: number): string[] {
  const counts = items.reduce((acc, item) => {
    acc[item] = (acc[item] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  return Object.entries(counts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
    .map(([item]) => item);
}