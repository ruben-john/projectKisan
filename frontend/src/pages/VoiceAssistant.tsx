/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, 
  MicOff, 
  Loader2, 
  Volume2, 
  VolumeX, 
  Globe, 
  MessageCircle,
  Bot,
  User,
  ChevronDown
} from 'lucide-react';
import { Layout } from '@/components/Layout';
import { GlassCard } from '@/components/GlassCard';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { 
  sendVoiceQuery, 
  getSupportedLanguages, 
  speakText, 
  stopSpeaking,
  type VoiceMessage 
} from '@/services/voiceService';

// Define the SpeechRecognition interface for TypeScript
interface IWindow extends Window {
  SpeechRecognition: any;
  webkitSpeechRecognition: any;
}

const VoiceAssistant = () => {
  const { t } = useTranslation();
  const [listening, setListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en-IN');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const supportedLanguages = getSupportedLanguages();

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Check speech recognition support
  useEffect(() => {
    const { SpeechRecognition, webkitSpeechRecognition }: IWindow = window as any;
    
    if (!SpeechRecognition && !webkitSpeechRecognition) {
      setSpeechSupported(false);
      toast.error("Speech recognition is not supported in this browser.");
      return;
    }

    const SpeechRecognitionAPI = SpeechRecognition || webkitSpeechRecognition;
    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = selectedLanguage;

    recognitionRef.current = recognition;

    // Event Handlers for Speech Recognition
    recognition.onstart = () => {
      setListening(true);
      setCurrentTranscript('');
      toast.info('Listening...');
    };

    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setCurrentTranscript(transcript);
      
      // Only process final results
      if (event.results[0].isFinal) {
        const userMessage: VoiceMessage = {
          id: Date.now().toString(),
          text: transcript,
          isUser: true,
          timestamp: new Date(),
          language: selectedLanguage
        };
        
        setMessages(prev => [...prev, userMessage]);
        setCurrentTranscript('');
        setIsProcessing(true);

        try {
          const aiResponse = await sendVoiceQuery(transcript, selectedLanguage);
          
          const assistantMessage: VoiceMessage = {
            id: (Date.now() + 1).toString(),
            text: aiResponse.text_response,
            isUser: false,
            timestamp: new Date(),
            language: selectedLanguage
          };
          
          setMessages(prev => [...prev, assistantMessage]);
          
          // Speak the response
          setIsSpeaking(true);
          speakText(aiResponse.text_response, selectedLanguage);
          
          // Reset speaking state after a delay
          setTimeout(() => setIsSpeaking(false), 3000);

        } catch (error) {
          toast.error("Failed to get a response from the assistant.");
          console.error(error);
        } finally {
          setIsProcessing(false);
        }
      }
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onerror = (event: any) => {
      if (event.error !== 'no-speech') {
        toast.error(`Speech recognition error: ${event.error}`);
      }
      setListening(false);
      setIsProcessing(false);
    };
    
    return () => {
      recognition.abort();
      stopSpeaking();
    };
  }, [selectedLanguage]);

  const handleVoiceToggle = () => {
    if (isProcessing) return;

    if (listening) {
      recognitionRef.current?.stop();
    } else {
      stopSpeaking();
      recognitionRef.current?.start();
    }
  };

  const handleStopSpeaking = () => {
    stopSpeaking();
    setIsSpeaking(false);
  };

  const getStatusText = () => {
    if (listening) return 'Listening...';
    if (isProcessing) return 'Processing...';
    if (isSpeaking) return 'Speaking...';
    return 'Tap to speak';
  };

  const getStatusColor = () => {
    if (listening) return 'text-green-400';
    if (isProcessing) return 'text-yellow-400';
    if (isSpeaking) return 'text-blue-400';
    return 'text-gray-400';
  };

  if (!speechSupported) {
    return (
      <Layout>
        <div className="flex min-h-[70vh] items-center justify-center">
          <GlassCard className="max-w-2xl text-center">
            <h1 className="mb-4 text-4xl font-bold text-red-400">Speech Not Supported</h1>
            <p className="text-lg text-gray-300">
              Your browser doesn't support speech recognition. Please use a modern browser like Chrome or Edge.
            </p>
          </GlassCard>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen voice-assistant-bg p-4">
        <div className="mx-auto max-w-4xl voice-assistant-container">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 text-center"
          >
            <h1 className="mb-4 text-4xl font-bold gradient-text">
              Krishi Mitra Voice Assistant
            </h1>
            <p className="text-gray-400">Your AI farming companion in multiple Indian languages</p>
          </motion.div>

          {/* Language Selector */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 flex justify-center"
          >
            <div className="glass-card-enhanced rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-green-400" />
                <span className="text-sm font-medium text-gray-300">Language:</span>
                <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                  <SelectTrigger className="w-48 language-selector">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-green-400/30">
                    {supportedLanguages.map((lang) => (
                      <SelectItem 
                        key={lang.code} 
                        value={lang.code}
                        className="text-gray-300 hover:bg-green-400/20"
                      >
                        <span className="flex items-center gap-2">
                          <span>{lang.flag}</span>
                          <span>{lang.name}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </motion.div>

          {/* Voice Control */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 flex justify-center"
          >
            <div className="glass-card-enhanced rounded-3xl p-8">
              <div className="flex flex-col items-center gap-6">
                {/* Mic Button */}
                <motion.div
                  animate={listening ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <Button
                    onClick={handleVoiceToggle}
                    disabled={isProcessing}
                    className={`mic-button h-24 w-24 rounded-full transition-all duration-300 ${
                      listening
                        ? 'mic-button-listening pulse-glow'
                        : isProcessing
                        ? 'mic-button-processing'
                        : 'mic-button-idle'
                    }`}
                  >
                    {isProcessing ? (
                      <Loader2 className="h-8 w-8 animate-spin text-white" />
                    ) : listening ? (
                      <Mic className="h-8 w-8 text-white" />
                    ) : (
                      <MicOff className="h-8 w-8 text-gray-300" />
                    )}
                  </Button>
                </motion.div>

                {/* Status Text */}
                <p className={`text-lg font-semibold ${
                  listening ? 'status-listening' : 
                  isProcessing ? 'status-processing' : 
                  isSpeaking ? 'status-speaking' : 
                  'text-gray-400'
                }`}>
                  {getStatusText()}
                </p>

                {/* Current Transcript */}
                <AnimatePresence>
                  {currentTranscript && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="max-w-md text-center"
                    >
                      <p className="text-sm text-gray-400 mb-1">You're saying:</p>
                      <p className="text-gray-300 italic">"{currentTranscript}"</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Stop Speaking Button */}
                {isSpeaking && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                  >
                    <Button
                      onClick={handleStopSpeaking}
                      variant="outline"
                      className="border-red-400 text-red-400 hover:bg-red-400/20"
                    >
                      <VolumeX className="h-4 w-4 mr-2" />
                      Stop Speaking
                    </Button>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Messages */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="glass-card-enhanced rounded-3xl min-h-[400px] max-h-[500px] overflow-hidden">
              <div className="p-4 border-b border-gray-700/50">
                <h3 className="text-lg font-semibold text-gray-300 flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-green-400" />
                  Conversation
                </h3>
              </div>
              
              <div className="p-4 space-y-4 max-h-[400px] overflow-y-auto voice-messages">
                {messages.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <Bot className="h-12 w-12 mx-auto mb-4 text-gray-600" />
                    <p>Start a conversation with Krishi Mitra!</p>
                    <p className="text-sm">Ask about farming, crops, weather, or market prices.</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, x: message.isUser ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                          message.isUser
                            ? 'voice-message-user'
                            : 'voice-message-assistant'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          {message.isUser ? (
                            <User className="h-4 w-4" />
                          ) : (
                            <Bot className="h-4 w-4" />
                          )}
                          <span className="text-xs font-medium">
                            {message.isUser ? 'You' : 'Krishi Mitra'}
                          </span>
                          <span className="text-xs opacity-70">
                            {message.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-sm">{message.text}</p>
                      </div>
                    </motion.div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default VoiceAssistant;