# Dream Weaver

> Unlock your inner world, one dream at a time.

Dream Weaver is a privacy-focused Base MiniApp that uses AI to interpret dreams and track patterns, connecting them to your waking life experiences.

## Features

### Core Functionality
- **AI Dream Interpreter**: Advanced AI analyzes dream descriptions to provide meaningful interpretations
- **Personalized Dream Journal**: Secure, encrypted digital journal with pattern tracking
- **On-Chain Identity**: Seamless authentication using Farcaster ID via Base ecosystem

### Privacy & Security
- End-to-end encryption for dream content
- Decentralized IPFS storage via Pinata
- Client-side encryption before data transmission
- Zero-knowledge approach to personal data

### Smart Features
- Pattern recognition across dream entries
- Emotion and theme tracking
- Connection to waking life events
- Subscription-based premium features

## Tech Stack

- **Frontend**: React + Vite + TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Blockchain**: Base (via Wagmi + RainbowKit)
- **Database**: Supabase (for metadata)
- **Storage**: Pinata IPFS (for encrypted dream content)
- **AI**: OpenAI/OpenRouter for dream interpretation
- **Authentication**: Farcaster (via Neynar API)

## Setup Instructions

1. **Clone and install dependencies**:
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in your API keys:
   - Supabase project URL and anon key
   - OpenAI/OpenRouter API key
   - Pinata API credentials
   - Neynar API key for Farcaster

3. **Set up Supabase database**:
   Create the following tables in your Supabase project:

   ```sql
   -- Users table
   CREATE TABLE users (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     address TEXT UNIQUE NOT NULL,
     fid TEXT,
     onboarded BOOLEAN DEFAULT FALSE,
     subscription_status TEXT DEFAULT 'free',
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- Dreams table
   CREATE TABLE dreams (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     user_id UUID REFERENCES users(id) ON DELETE CASCADE,
     title TEXT NOT NULL,
     timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
     raw_text TEXT NOT NULL,
     interpreted_text TEXT,
     emotions TEXT[] DEFAULT '{}',
     tags TEXT[] DEFAULT '{}',
     linked_events TEXT[] DEFAULT '{}',
     ipfs_hash TEXT,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Build for production**:
   ```bash
   npm run build
   ```

## Usage

1. **Connect Wallet**: Users connect their Base wallet via RainbowKit
2. **Onboarding**: First-time users go through privacy and feature explanation
3. **Record Dreams**: Add dreams with title, description, emotions, and tags
4. **AI Interpretation**: Get instant AI-powered dream analysis
5. **Track Patterns**: View dashboard with insights and recurring themes
6. **Manage Privacy**: All dreams encrypted client-side before storage

## Business Model

- **Free Tier**: Basic journal, limited AI interpretations
- **Premium ($5/month)**: Unlimited interpretations, advanced analytics
- **Crypto Payments**: Native Base ecosystem payments via x402

## Architecture

```
┌─────────────────┐    ┌──────────────┐    ┌─────────────┐
│   React App     │    │   Supabase   │    │   Pinata    │
│   (Frontend)    │────│  (Metadata)  │    │   (IPFS)    │
└─────────────────┘    └──────────────┘    └─────────────┘
         │                       │                 │
         │              ┌─────────────┐    ┌──────────────┐
         └──────────────│   OpenAI    │    │  Farcaster   │
                        │    (AI)     │    │  (Identity)  │
                        └─────────────┘    └──────────────┘
```

## Contributing

1. Follow the established patterns and components
2. Maintain mobile-first responsive design
3. Ensure all API calls include proper error handling
4. Test encryption/decryption flows thoroughly
5. Keep user privacy as the top priority

## License

MIT License - see LICENSE file for details.