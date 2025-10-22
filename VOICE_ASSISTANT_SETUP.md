
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Create environment file
echo "GEMINI_API_KEY=your_gemini_api_key_here" > .env

# Start the FastAPI server
uvicorn main:app --reload --host 0.0.0.0 --port 8001
```

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### 3. Get Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/)
2. Sign in with your Google account
3. Create a new API key
4. Copy the key and add it to `backend/.env`:
   ```
   GEMINI_API_KEY=your_actual_api_key_here
   ```

## 🎯 Usage

1. **Open the Voice Assistant**: Navigate to `/voice-assistant` in your browser
2. **Select Language**: Choose your preferred Indian language from the dropdown
3. **Start Speaking**: Click the microphone button and speak your farming question
4. **Listen to Response**: The AI will respond in your selected language
5. **View Conversation**: See the full conversation history in the chat interface

## 🌍 Supported Languages

| Language | Code | Flag |
|----------|------|------|
| English (India) | `en-IN` | 🇮🇳 |
| Hindi (India) | `hi-IN` | 🇮🇳 |
| Tamil (India) | `ta-IN` | 🇮🇳 |
| Telugu (India) | `te-IN` | 🇮🇳 |
| Kannada (India) | `kn-IN` | 🇮🇳 |
| Bengali (India) | `bn-IN` | 🇮🇳 |
| Marathi (India) | `mr-IN` | 🇮🇳 |
| Gujarati (India) | `gu-IN` | 🇮🇳 |
| Malayalam (India) | `ml-IN` | 🇮🇳 |

## 🛠️ Technical Architecture

### Frontend (React + TypeScript)
- **Voice Recognition**: Web Speech API with language detection
- **UI Framework**: React with TypeScript and TailwindCSS
- **Animations**: Framer Motion for smooth transitions
- **State Management**: React hooks for local state
- **Styling**: Custom glassmorphism design with dark theme

### Backend (FastAPI + Python)
- **AI Integration**: Google Gemini API with fallback to Ollama
- **Language Support**: Context-aware prompts for each language
- **API Endpoints**: RESTful API for voice assistant queries
- **Error Handling**: Comprehensive error handling and logging

### Key Components

```
frontend/src/
├── pages/VoiceAssistant.tsx     # Main voice assistant component
├── services/voiceService.ts     # API service and utilities
└── components/ui/               # Reusable UI components

backend/
├── main.py                     # FastAPI application
├── requirements.txt            # Python dependencies
└── .env                       # Environment variables
```

## 🎨 UI Features

- **Glassmorphism Design**: Modern glass-like cards with backdrop blur
- **Animated Mic Button**: Pulsing animation while listening
- **Status Indicators**: Color-coded status (listening, processing, speaking)
- **Message Bubbles**: Distinct styling for user and AI messages
- **Responsive Layout**: Mobile-first design with adaptive sizing
- **Smooth Animations**: Framer Motion for fluid transitions

## 🔧 Configuration

### Environment Variables

```bash
# Backend (.env)
GEMINI_API_KEY=your_gemini_api_key_here
```

### Customization

You can customize the voice assistant by modifying:

1. **Languages**: Add more languages in `voiceService.ts`
2. **Styling**: Update CSS classes in `index.css`
3. **AI Behavior**: Modify prompts in `main.py`
4. **UI Components**: Customize components in `VoiceAssistant.tsx`

## 🐛 Troubleshooting

### Common Issues

1. **Speech Recognition Not Working**
   - Ensure you're using Chrome or Edge browser
   - Check microphone permissions
   - Try refreshing the page

2. **API Errors**
   - Verify Gemini API key is correct
   - Check backend server is running on port 8000
   - Check browser console for error messages

3. **Language Not Recognized**
   - Ensure the language is supported by Web Speech API
   - Try switching to a different language
   - Check browser language settings

### Browser Compatibility

- ✅ Chrome 25+
- ✅ Edge 79+
- ✅ Safari 14.1+
- ❌ Firefox (limited speech recognition support)

## 📱 Mobile Usage

The voice assistant is fully responsive and works on mobile devices:

- Touch-friendly interface
- Optimized button sizes
- Responsive message layout
- Mobile-optimized animations

## 🔒 Security Notes

- API keys are stored in environment variables
- No sensitive data is stored in the frontend
- All API calls are made over HTTPS in production
- Speech data is processed locally in the browser

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build
# Deploy the dist folder
```

### Backend (Railway/Heroku)
```bash
cd backend
# Add Procfile for production
echo "web: uvicorn main:app --host 0.0.0.0 --port \$PORT" > Procfile
# Deploy with your platform
```

## 📄 License

This project is part of the Krishi Mitra farming assistant application.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues and questions:
- Check the troubleshooting section
- Review browser console for errors
- Ensure all dependencies are installed
- Verify API keys are correct

---

**Happy Farming with Krishi Mitra! 🌾**

