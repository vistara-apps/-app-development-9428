import { interpretDream } from './openai';

export interface Dream {
  id: string;
  title: string;
  rawText: string;
  timestamp: string;
  emotions: string[];
  tags: string[];
  linkedEvents: string[];
  interpretedText?: string;
}

export interface PatternInsight {
  type: 'recurring_symbol' | 'emotional_pattern' | 'temporal_pattern' | 'theme_evolution';
  title: string;
  description: string;
  confidence: number;
  relatedDreams: string[];
  actionableInsight: string;
}

export interface DreamPattern {
  symbols: { [key: string]: number };
  emotions: { [key: string]: number };
  themes: { [key: string]: number };
  timePatterns: { [key: string]: number };
  linkedEvents: { [key: string]: number };
}

export const analyzeDreamPatterns = (dreams: Dream[]): DreamPattern => {
  const patterns: DreamPattern = {
    symbols: {},
    emotions: {},
    themes: {},
    timePatterns: {},
    linkedEvents: {},
  };

  dreams.forEach(dream => {
    // Analyze emotions
    dream.emotions.forEach(emotion => {
      patterns.emotions[emotion] = (patterns.emotions[emotion] || 0) + 1;
    });

    // Analyze tags/themes
    dream.tags.forEach(tag => {
      patterns.themes[tag] = (patterns.themes[tag] || 0) + 1;
    });

    // Analyze linked events
    dream.linkedEvents.forEach(event => {
      patterns.linkedEvents[event] = (patterns.linkedEvents[event] || 0) + 1;
    });

    // Analyze time patterns (day of week, time of day)
    const dreamDate = new Date(dream.timestamp);
    const dayOfWeek = dreamDate.toLocaleDateString('en-US', { weekday: 'long' });
    const hour = dreamDate.getHours();
    const timeOfDay = hour < 6 ? 'Night' : hour < 12 ? 'Morning' : hour < 18 ? 'Afternoon' : 'Evening';
    
    patterns.timePatterns[dayOfWeek] = (patterns.timePatterns[dayOfWeek] || 0) + 1;
    patterns.timePatterns[timeOfDay] = (patterns.timePatterns[timeOfDay] || 0) + 1;

    // Extract symbols from dream text (simple keyword extraction)
    const commonSymbols = [
      'water', 'fire', 'flying', 'falling', 'animals', 'house', 'car', 'death', 'birth',
      'school', 'work', 'family', 'friends', 'chase', 'lost', 'naked', 'teeth', 'snake',
      'spider', 'dog', 'cat', 'bird', 'ocean', 'mountain', 'forest', 'city', 'bridge',
      'door', 'window', 'mirror', 'phone', 'money', 'food', 'baby', 'wedding', 'funeral'
    ];

    const dreamText = (dream.rawText + ' ' + dream.title).toLowerCase();
    commonSymbols.forEach(symbol => {
      if (dreamText.includes(symbol)) {
        patterns.symbols[symbol] = (patterns.symbols[symbol] || 0) + 1;
      }
    });
  });

  return patterns;
};

export const generatePatternInsights = async (dreams: Dream[]): Promise<PatternInsight[]> => {
  if (dreams.length < 3) {
    return [{
      type: 'theme_evolution',
      title: 'Building Your Dream Journal',
      description: 'You\'re just getting started! Record more dreams to unlock pattern insights.',
      confidence: 1.0,
      relatedDreams: dreams.map(d => d.id),
      actionableInsight: 'Try to record dreams consistently for at least a week to see meaningful patterns emerge.',
    }];
  }

  const patterns = analyzeDreamPatterns(dreams);
  const insights: PatternInsight[] = [];

  // Recurring symbols insight
  const topSymbols = Object.entries(patterns.symbols)
    .filter(([_, count]) => count >= 2)
    .sort(([_, a], [__, b]) => b - a)
    .slice(0, 3);

  if (topSymbols.length > 0) {
    const [topSymbol, count] = topSymbols[0];
    const relatedDreams = dreams
      .filter(dream => 
        (dream.rawText + ' ' + dream.title).toLowerCase().includes(topSymbol)
      )
      .map(d => d.id);

    insights.push({
      type: 'recurring_symbol',
      title: `Recurring Symbol: ${topSymbol.charAt(0).toUpperCase() + topSymbol.slice(1)}`,
      description: `The symbol "${topSymbol}" appears in ${count} of your dreams, suggesting it holds significant meaning in your subconscious.`,
      confidence: Math.min(count / dreams.length, 1.0),
      relatedDreams,
      actionableInsight: `Reflect on what "${topSymbol}" represents in your waking life. Consider journaling about your associations with this symbol.`,
    });
  }

  // Emotional patterns insight
  const topEmotions = Object.entries(patterns.emotions)
    .filter(([_, count]) => count >= 2)
    .sort(([_, a], [__, b]) => b - a)
    .slice(0, 2);

  if (topEmotions.length > 0) {
    const [topEmotion, count] = topEmotions[0];
    const relatedDreams = dreams
      .filter(dream => dream.emotions.includes(topEmotion))
      .map(d => d.id);

    insights.push({
      type: 'emotional_pattern',
      title: `Dominant Emotion: ${topEmotion}`,
      description: `${topEmotion} appears frequently in your dreams (${count} times), indicating this emotion may be prominent in your subconscious processing.`,
      confidence: Math.min(count / dreams.length, 1.0),
      relatedDreams,
      actionableInsight: `Consider what aspects of your waking life might be triggering ${topEmotion}. This could be an area for personal reflection or growth.`,
    });
  }

  // Temporal patterns insight
  const timeEntries = Object.entries(patterns.timePatterns)
    .filter(([key, _]) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].includes(key))
    .sort(([_, a], [__, b]) => b - a);

  if (timeEntries.length > 0) {
    const [topDay, count] = timeEntries[0];
    if (count >= 2) {
      const relatedDreams = dreams
        .filter(dream => {
          const dreamDate = new Date(dream.timestamp);
          const dayOfWeek = dreamDate.toLocaleDateString('en-US', { weekday: 'long' });
          return dayOfWeek === topDay;
        })
        .map(d => d.id);

      insights.push({
        type: 'temporal_pattern',
        title: `${topDay} Dream Pattern`,
        description: `You tend to have more vivid or memorable dreams on ${topDay}s (${count} recorded dreams).`,
        confidence: Math.min(count / dreams.length, 1.0),
        relatedDreams,
        actionableInsight: `Pay attention to your ${topDay} routine, stress levels, or activities that might influence your dream patterns.`,
      });
    }
  }

  // Theme evolution insight (if we have dreams spanning multiple weeks)
  const dreamDates = dreams.map(d => new Date(d.timestamp)).sort((a, b) => a.getTime() - b.getTime());
  const daySpan = (dreamDates[dreamDates.length - 1].getTime() - dreamDates[0].getTime()) / (1000 * 60 * 60 * 24);
  
  if (daySpan > 14) {
    const recentDreams = dreams.filter(dream => {
      const dreamDate = new Date(dream.timestamp);
      const daysAgo = (Date.now() - dreamDate.getTime()) / (1000 * 60 * 60 * 24);
      return daysAgo <= 7;
    });

    const olderDreams = dreams.filter(dream => {
      const dreamDate = new Date(dream.timestamp);
      const daysAgo = (Date.now() - dreamDate.getTime()) / (1000 * 60 * 60 * 24);
      return daysAgo > 7;
    });

    if (recentDreams.length > 0 && olderDreams.length > 0) {
      insights.push({
        type: 'theme_evolution',
        title: 'Dream Theme Evolution',
        description: `Your dream themes have evolved over time. Recent dreams show different patterns compared to earlier entries.`,
        confidence: 0.7,
        relatedDreams: [...recentDreams.slice(0, 3), ...olderDreams.slice(0, 3)].map(d => d.id),
        actionableInsight: 'Compare your recent dreams with older ones to see how your subconscious concerns and interests have shifted.',
      });
    }
  }

  return insights;
};

export const generateAIPatternAnalysis = async (dreams: Dream[]): Promise<string> => {
  if (dreams.length < 3) {
    return "You need at least 3 dreams recorded to generate meaningful AI pattern analysis. Keep recording your dreams!";
  }

  const patterns = analyzeDreamPatterns(dreams);
  
  // Create a summary of patterns for AI analysis
  const patternSummary = {
    totalDreams: dreams.length,
    topEmotions: Object.entries(patterns.emotions)
      .sort(([_, a], [__, b]) => b - a)
      .slice(0, 5),
    topSymbols: Object.entries(patterns.symbols)
      .sort(([_, a], [__, b]) => b - a)
      .slice(0, 5),
    topThemes: Object.entries(patterns.themes)
      .sort(([_, a], [__, b]) => b - a)
      .slice(0, 5),
    recentDreams: dreams.slice(0, 3).map(d => ({
      title: d.title,
      emotions: d.emotions,
      tags: d.tags,
    })),
  };

  const analysisPrompt = `As a dream analyst, provide insights on these dream patterns:

Total Dreams: ${patternSummary.totalDreams}

Top Emotions: ${patternSummary.topEmotions.map(([emotion, count]) => `${emotion} (${count})`).join(', ')}

Top Symbols: ${patternSummary.topSymbols.map(([symbol, count]) => `${symbol} (${count})`).join(', ')}

Top Themes: ${patternSummary.topThemes.map(([theme, count]) => `${theme} (${count})`).join(', ')}

Recent Dreams:
${patternSummary.recentDreams.map((dream, i) => `${i + 1}. "${dream.title}" - Emotions: ${dream.emotions.join(', ')} - Themes: ${dream.tags.join(', ')}`).join('\n')}

Please provide:
1. Overall pattern analysis
2. Psychological insights
3. Potential connections to waking life
4. Recommendations for personal growth`;

  try {
    return await interpretDream(analysisPrompt);
  } catch (error) {
    console.error('Error generating AI pattern analysis:', error);
    return "Unable to generate AI pattern analysis at this time. Please try again later.";
  }
};
