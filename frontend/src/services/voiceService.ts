export interface VoiceResponse {
  text_response: string;
  language?: string;
  model_used?: string;
  audio_url?: string;
}

export interface VoiceMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  language?: string;
}

const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8000';

export const sendVoiceQuery = async (query: string, language: string): Promise<VoiceResponse> => {
  try {
    // Use the new voice assistant endpoint
    const response = await fetch(`${API_BASE_URL}/api/voice-assistant`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, language }),
    });

    if (!response.ok) {
      throw new Error('Voice service failed');
    }

    return await response.json();
  } catch (error) {
    console.error('Voice Service Error:', error);
    // Mock response for development
    return {
      text_response: 'I am your farming assistant. How can I help you today?',
      language: language,
      model_used: 'fallback'
    };
  }
};

// Speech Recognition and Synthesis utilities
export const getSupportedLanguages = () => {
  return [
    { code: 'en-IN', name: 'English (India)', flag: '🇮🇳' },
    { code: 'hi-IN', name: 'Hindi (India)', flag: '🇮🇳' },
    { code: 'ta-IN', name: 'Tamil (India)', flag: '🇮🇳' },
    { code: 'te-IN', name: 'Telugu (India)', flag: '🇮🇳' },
    { code: 'kn-IN', name: 'Kannada (India)', flag: '🇮🇳' },
    { code: 'bn-IN', name: 'Bengali (India)', flag: '🇮🇳' },
    { code: 'mr-IN', name: 'Marathi (India)', flag: '🇮🇳' },
    { code: 'gu-IN', name: 'Gujarati (India)', flag: '🇮🇳' },
    { code: 'ml-IN', name: 'Malayalam (India)', flag: '🇮🇳' }
  ];
};

export const speakText = (text: string, language: string) => {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = 0.8;
    utterance.pitch = 1;
    utterance.volume = 0.8;
    speechSynthesis.speak(utterance);
  }
};

export const stopSpeaking = () => {
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
  }
};
