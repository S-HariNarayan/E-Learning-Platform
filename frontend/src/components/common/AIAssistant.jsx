import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMic, FiMicOff, FiX, FiMessageSquare, FiVolume2, FiVolumeX } from 'react-icons/fi';
import { aiAPI } from '../../api/services';
import toast from 'react-hot-toast';

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [messages, setMessages] = useState([{ sender: 'ai', text: 'Hi! I am the Smart E-Learning Guide. How can I help you today?' }]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, transcript, isProcessing, isOpen]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-IN'; // Uses Indian English, works well for Tamil accents too

      recognitionRef.current.onresult = (event) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        // We use a functional update hack to get latest transcript since it's not in the deps array correctly
        // Instead, we will rely on handleUserSubmit being called from the UI input, 
        // OR we can trigger it if transcript is populated.
      };
    } else {
      console.warn('Speech Recognition API not supported in this browser.');
    }
  }, []);

  // When listening stops and we have a transcript, submit it
  useEffect(() => {
    if (!isListening && transcript.trim().length > 0) {
      const textToSubmit = transcript;
      setTranscript('');
      handleUserSubmit(textToSubmit);
    }
  }, [isListening]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setTranscript('');
      try {
        recognitionRef.current?.start();
        setIsListening(true);
        if (!isOpen) setIsOpen(true);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const speak = (text) => {
    if (isMuted || !('speechSynthesis' in window)) return;
    
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Attempt to load Indian English female voice specifically, or fallback to any female voice
    const voices = window.speechSynthesis.getVoices();
    
    const isFemale = (v) => {
      const name = v.name.toLowerCase();
      return name.includes('female') || name.includes('woman') || name.includes('zira') || name.includes('samantha') || name.includes('victoria');
    };

    const indianFemale = voices.find(v => v.lang.includes('en-IN') && isFemale(v));
    const fallbackFemale = voices.find(v => isFemale(v));
    const fallbackIndian = voices.find(v => v.lang.includes('en-IN') || v.name.includes('India'));
    
    if (indianFemale) utterance.voice = indianFemale;
    else if (fallbackFemale) utterance.voice = fallbackFemale;
    else if (fallbackIndian) utterance.voice = fallbackIndian;
    
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  const handleUserSubmit = async (text) => {
    if (!text.trim()) return;
    
    // Intent Detection
    const lowerText = text.toLowerCase();
    if (lowerText.includes('how do i pay') || lowerText.includes('payment') || lowerText.includes('buy course')) {
      navigate('/courses');
      toast('Redirecting to courses for payment...', { icon: '💳' });
    }

    setMessages(prev => [...prev, { sender: 'user', text }]);
    setIsProcessing(true);

    try {
      const { data } = await aiAPI.ask(text);
      const aiReply = data.reply;
      
      setMessages(prev => [...prev, { sender: 'ai', text: aiReply }]);
      speak(aiReply);
      
    } catch (err) {
      // Log specific error codes for debugging without exposing keys
      const statusCode = err.response?.status || 'Network Error';
      const errorMessage = err.response?.data?.errorDetails || err.response?.data?.message || err.message;
      console.warn(`[Brain Connection Error] Status: ${statusCode} | Details: ${errorMessage}`);
      
      const errorMsg = 'Sorry, I am having trouble connecting to my brain right now. Please check the console for details.';
      setMessages(prev => [...prev, { sender: 'ai', text: errorMsg }]);
      speak('Sorry, I am having trouble connecting to my brain right now.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end font-sans">
      {/* Chat Window */}
      {isOpen && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 w-[90vw] sm:w-96 mb-4 overflow-hidden flex flex-col transition-all duration-300 transform origin-bottom-right">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-600 to-indigo-600 p-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center relative">
                <FiMessageSquare />
                {isListening && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping"></span>
                )}
              </div>
              <div>
                <h3 className="font-bold text-sm">Smart Guide</h3>
                <p className="text-xs text-blue-100">AI Assistant</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => {
                setIsMuted(!isMuted);
                if (!isMuted) window.speechSynthesis.cancel();
              }} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                {isMuted ? <FiVolumeX size={16} /> : <FiVolume2 size={16} />}
              </button>
              <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                <FiX size={16} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="h-80 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-800/50">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                  msg.sender === 'user' 
                    ? 'bg-primary-600 text-white rounded-br-sm shadow-sm' 
                    : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-sm shadow-sm'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isProcessing && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 rounded-2xl rounded-bl-sm shadow-sm flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                </div>
              </div>
            )}
            {transcript && (
              <div className="flex justify-end">
                <div className="max-w-[85%] p-3 rounded-2xl text-sm bg-primary-600/60 text-white rounded-br-sm italic shadow-sm">
                  {transcript}...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 flex gap-2">
            <input 
              type="text" 
              placeholder="Type or use mic..." 
              className="input flex-1 py-2 text-sm"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleUserSubmit(e.target.value);
                  e.target.value = '';
                }
              }}
            />
            <button 
              onClick={toggleListening}
              className={`p-3 rounded-xl flex items-center justify-center transition-all ${
                isListening 
                  ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg animate-pulse' 
                  : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300'
              }`}
            >
              {isListening ? <FiMicOff size={18} /> : <FiMic size={18} />}
            </button>
          </div>
        </div>
      )}

      {/* Floating Action Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-gradient-to-r from-primary-600 to-indigo-600 rounded-full shadow-lg flex items-center justify-center text-white hover:shadow-xl hover:scale-105 transition-transform"
        >
          <FiMessageSquare size={24} />
        </button>
      )}
      
      {/* Mic toggle shortcut when closed */}
      {!isOpen && (
        <button 
          onClick={toggleListening}
          className={`absolute -top-14 right-1 w-10 h-10 rounded-full shadow-md flex items-center justify-center transition-all ${
            isListening 
              ? 'bg-red-500 text-white animate-pulse' 
              : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
          }`}
        >
          {isListening ? <FiMicOff size={16} /> : <FiMic size={16} />}
        </button>
      )}
    </div>
  );
}
