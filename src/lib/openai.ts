import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || '',
  baseURL: "https://openrouter.ai/api/v1",
  dangerouslyAllowBrowser: true,
});

export const interpretDream = async (dreamText: string): Promise<string> => {
  try {
    const response = await openai.chat.completions.create({
      model: 'google/gemini-2.0-flash-001',
      messages: [
        {
          role: 'system',
          content: `You are a professional dream analyst with expertise in psychology, symbolism, and dream interpretation. Provide thoughtful, compassionate, and insightful dream interpretations that help users understand their subconscious mind. Focus on:

1. Common dream symbols and their meanings
2. Emotional themes and patterns
3. Possible connections to waking life
4. Psychological frameworks (Jungian, Freudian when relevant)
5. Actionable insights for personal growth

Keep interpretations positive, encouraging, and helpful. Avoid being prescriptive or overly definitive. Instead, offer possibilities and invite reflection.`
        },
        {
          role: 'user',
          content: `Please interpret this dream: ${dreamText}`
        }
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    return response.choices[0]?.message?.content || 'Unable to generate interpretation at this time.';
  } catch (error) {
    console.error('Error interpreting dream:', error);
    return 'Sorry, I encountered an error while interpreting your dream. Please try again later.';
  }
};