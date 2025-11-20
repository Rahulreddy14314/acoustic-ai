# Acoustic AI - Advanced Voice-Based AI Assistant

An advanced voice-based AI assistant with emotion recognition, background noise classification, and real-time feedback visualization. Built for the Ministry of Defence Hackathon by Reson AI Team.

## Features

- **Speech Recognition** - Real-time transcription using Google Cloud Speech-to-Text
- **Emotion Detection** - Audio analysis for emotional states
- **Background Noise Classification** - Identify environmental contexts
- **Mental State Analysis** - Track stress, energy, and focus levels
- **Behavioral Trend Visualization** - Live emotion graphs and analytics
- **AI Chat Interface** - Contextual conversations powered by Google Gemini
- **Voice Feedback** - Natural text-to-speech responses
- **Session History** - Track and analyze emotional patterns over time

## Tech Stack

### Frontend & Backend
- Next.js 16 with App Router
- React 19 with TypeScript
- Tailwind CSS v4
- shadcn/ui components
- Web Audio API for visualization

### APIs & Services
- **Google Cloud Speech-to-Text API** (transcription via REST API)
- **Google Cloud Text-to-Speech API** (voice synthesis via REST API)
- **Google Gemini API** (AI conversations)

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- **Google Cloud API key**
- **Google Gemini API key**

### Installation

1. Install dependencies:
\`\`\`bash
npm install
\`\`\`

2. Set up environment variables:

Create a `.env.local` file or add to Vercel environment variables:

\`\`\`bash
# Google API Key (for Speech-to-Text and Text-to-Speech)
GOOGLE_API_KEY=your-google-api-key-here

# Google Gemini API Key (for AI chat)
GOOGLE_GEMINI_API_KEY=your-gemini-api-key-here
\`\`\`

3. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

4. Open [http://localhost:3000](http://localhost:3000)

## Required Google APIs

This application uses **ONLY** Google services with API keys:

1. **Google Cloud Speech-to-Text API**
   - Real-time audio transcription
   - Automatic punctuation
   - Language detection

2. **Google Cloud Text-to-Speech API**
   - Natural voice synthesis
   - Neural2 voices for realistic speech
   - Customizable pitch and speed

3. **Google Gemini API**
   - Emotion-aware AI conversations
   - Context understanding
   - Empathetic responses

### Setting Up Google Cloud API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com)

2. Create a new project or select an existing one

3. Enable required APIs:
   - Go to **APIs & Services** > **Library**
   - Search for and enable:
     - **Cloud Speech-to-Text API**
     - **Cloud Text-to-Speech API**

4. Create an API key:
   - Go to **APIs & Services** > **Credentials**
   - Click **Create Credentials** > **API Key**
   - Copy the API key and add it to your environment variables as `GOOGLE_API_KEY`

5. **Get Google Gemini API key:**
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create an API key
   - Add to your environment variables as `GOOGLE_GEMINI_API_KEY`

## Architecture

The application uses a **serverless architecture** with Next.js API routes:

- **Frontend**: React components with real-time audio visualization
- **API Routes**: Next.js API routes call Google Cloud REST APIs directly
- **Audio Processing**: Client-side audio analysis for emotion detection

### API Endpoints

- `POST /api/process-audio` - Process audio for transcription and emotion detection
- `POST /api/chat` - Send messages to AI assistant (powered by Gemini)
- `POST /api/text-to-speech` - Convert text to speech (Google Cloud TTS)
- `GET /api/emotion-history` - Retrieve emotion timeline
- `GET /api/sessions` - Get session history

## Emotion Detection

The emotion detection uses audio feature analysis:

- Energy levels
- Zero-crossing rate
- Amplitude analysis
- Spectral features

The system analyzes these features to estimate emotional states like calm, happy, excited, or anxious.

## Deployment

### Deploy to Vercel

1. Push your code to GitHub

2. Connect to Vercel and deploy

3. Add environment variables in Vercel dashboard:
   - `GOOGLE_API_KEY` (your Google Cloud API key)
   - `GOOGLE_GEMINI_API_KEY` (your Gemini API key)

## Project Structure

\`\`\`
acoustic-ai/
├── app/                    # Next.js app directory
│   ├── api/               # API routes (Google Cloud integration)
│   │   ├── process-audio/
│   │   ├── chat/
│   │   ├── text-to-speech/
│   │   ├── emotion-history/
│   │   └── sessions/
│   ├── page.tsx           # Main page
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── audio-recorder.tsx
│   ├── emotion-dashboard.tsx
│   ├── chat-interface.tsx
│   └── session-history.tsx
└── README.md
\`\`\`

## Environment Variables

**Required:**
- `GOOGLE_API_KEY` - Google Cloud API key (for Speech-to-Text and Text-to-Speech)
- `GOOGLE_GEMINI_API_KEY` - Your Google Gemini API key

**Setting Environment Variables:**

In v0, add these in the **Vars** section of the in-chat sidebar.

For local development, create a `.env.local` file with the above variables.

## Contributing

This project was created for the Ministry of Defence Hackathon. For questions or contributions, contact the Reson AI Team.

## License

MIT License - See LICENSE file for details

## Acknowledgments

- Reson AI Team
- Ministry of Defence Hackathon
- Google Cloud Platform
- Google Gemini API
