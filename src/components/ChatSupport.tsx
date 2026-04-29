import { useState, useRef, useEffect } from 'react';
import { X, Send, MessageCircle, User, Bot, Zap, Calendar, Shield, DollarSign, Clock, Paperclip, Mic, MicOff, Image as ImageIcon } from 'lucide-react';

interface ChatSupportProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  suggestions?: string[];
  attachment?: {
    type: 'image' | 'file';
    name: string;
    url: string;
  };
}

export function ChatSupport({ isOpen, onClose, onOpen }: ChatSupportProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! 👋 Welcome to FixIT support. I\'m here to help you 24/7. How can I assist you today?',
      sender: 'bot',
      timestamp: new Date(),
      suggestions: ['Book a service', 'Check pricing', 'Service warranty', 'Track booking'],
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognition = useRef<any>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (text?: string) => {
    const messageText = text || inputValue;
    if (!messageText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate bot typing and response
    setTimeout(() => {
      setIsTyping(false);
      const botResponse = getBotResponse(messageText);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponse.text,
        sender: 'bot',
        timestamp: new Date(),
        suggestions: botResponse.suggestions,
      };
      setMessages((prev) => [...prev, botMessage]);
    }, 1200);
  };

  const getBotResponse = (userInput: string): { text: string; suggestions?: string[] } => {
    const input = userInput.toLowerCase();
    
    if (input.includes('book') || input.includes('appointment') || input.includes('service')) {
      return {
        text: '🔧 Great! I can help you book a service. We offer:\n\n• Electrician Services\n• Plumbing Services\n• AC & Appliance Repair\n• Carpentry Work\n\nWhich service would you like to book?',
        suggestions: ['Electrician', 'Plumber', 'AC Repair', 'Carpenter'],
      };
    }
    
    if (input.includes('electrician')) {
      return {
        text: '⚡ Electrician Services:\n\n• Wiring & Repairs - ₹299 onwards\n• Switch/Socket Installation - ₹199\n• Appliance Installation - ₹499\n• Safety Inspection - ₹599\n\nAll services include 1-year warranty! Would you like to book now?',
        suggestions: ['Book electrician', 'Check availability', 'More details'],
      };
    }
    
    if (input.includes('plumber') || input.includes('plumbing')) {
      return {
        text: '💧 Plumber Services:\n\n• Leak Repairs - ₹349 onwards\n• Pipe Fitting - ₹399\n• Bathroom Fixing - ₹499\n• Tap/Faucet Install - ₹249\n\nSame-day service available! Ready to book?',
        suggestions: ['Book plumber', 'Emergency service', 'Pricing details'],
      };
    }
    
    if (input.includes('price') || input.includes('cost') || input.includes('charge') || input.includes('₹')) {
      return {
        text: '💰 Our Transparent Pricing:\n\n• Electrician: ₹299 - ₹999\n• Plumber: ₹349 - ₹1,499\n• AC Repair: ₹499 - ₹2,499\n• Carpenter: ₹399 - ₹1,999\n\nFinal price depends on the work. Free inspection included!',
        suggestions: ['Book now', 'Compare services', 'Ask about warranty'],
      };
    }
    
    if (input.includes('warranty') || input.includes('guarantee')) {
      return {
        text: '🛡️ Service Warranty:\n\n✅ Up to 1-year warranty on all repairs\n✅ Free revisit if issue persists\n✅ Genuine parts only\n✅ Certified professionals\n\nYour satisfaction is guaranteed!',
        suggestions: ['Book service', 'Terms & conditions', 'Contact support'],
      };
    }
    
    if (input.includes('track') || input.includes('status') || input.includes('booking')) {
      return {
        text: '📍 Track Your Booking:\n\nYou can track your booking status in real-time:\n• View worker location\n• Get live updates\n• Direct worker contact\n\nPlease share your booking ID to check status.',
        suggestions: ['Go to dashboard', 'Call support', 'WhatsApp update'],
      };
    }
    
    if (input.includes('payment') || input.includes('pay')) {
      return {
        text: '💳 Payment Options:\n\n✅ Cash on completion\n✅ UPI (Google Pay, PhonePe, Paytm)\n✅ Credit/Debit Cards\n✅ Net Banking\n\nPay only after you\'re satisfied with the service!',
        suggestions: ['Book service', 'Refund policy', 'Payment issues'],
      };
    }
    
    if (input.includes('emergency') || input.includes('urgent') || input.includes('asap')) {
      return {
        text: '🚨 Emergency Service Available!\n\nWe offer same-day emergency service:\n• 2-hour response time\n• 24/7 availability\n• Priority booking\n• Additional ₹200 charge\n\nShall I book an emergency service for you?',
        suggestions: ['Yes, book emergency', 'Regular booking', 'Call now'],
      };
    }
    
    if (input.includes('cancel') || input.includes('reschedule')) {
      return {
        text: '📅 Cancellation & Rescheduling:\n\n• Free cancellation up to 2 hours before\n• Easy reschedule option\n• Full refund if worker doesn\'t show\n\nNeed help with your booking?',
        suggestions: ['Go to dashboard', 'Call support', 'Policy details'],
      };
    }
    
    if (input.includes('hello') || input.includes('hi') || input.includes('hey')) {
      return {
        text: '👋 Hello there! I\'m your FixIT assistant. I can help you with:\n\n• Booking services\n• Pricing information\n• Tracking orders\n• Service warranties\n• Payment options\n\nWhat would you like to know?',
        suggestions: ['Book service', 'Check pricing', 'Track order', 'Get support'],
      };
    }
    
    if (input.includes('time') || input.includes('hour') || input.includes('schedule')) {
      return {
        text: '⏰ Service Timings:\n\n• Morning: 9 AM - 12 PM\n• Afternoon: 12 PM - 3 PM\n• Evening: 3 PM - 6 PM\n• Night: 6 PM - 9 PM\n\nEmergency services available 24/7! Which slot works for you?',
        suggestions: ['Morning slot', 'Evening slot', 'Emergency service'],
      };
    }
    
    if (input.includes('thank') || input.includes('thanks')) {
      return {
        text: '😊 You\'re very welcome! Is there anything else I can help you with today?',
        suggestions: ['Book service', 'Check pricing', 'No, I\'m good'],
      };
    }
    
    // Default response with smart suggestions
    return {
      text: '🤖 I\'m here to help! Here are some things I can assist you with:\n\n• Book any home service\n• Get pricing information\n• Check service warranty\n• Track your bookings\n• Payment & refunds\n• Emergency services\n\nWhat would you like to know more about?',
      suggestions: ['Book service', 'Pricing', 'Warranty info', 'Emergency help'],
    };
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const url = e.target?.result as string;
        const userMessage: Message = {
          id: Date.now().toString(),
          text: `Uploaded ${file.name}`,
          sender: 'user',
          timestamp: new Date(),
          attachment: {
            type: file.type.includes('image') ? 'image' : 'file',
            name: file.name,
            url: url,
          },
        };
        setMessages((prev) => [...prev, userMessage]);
        setInputValue('');
        setIsTyping(true);

        // Simulate bot typing and response
        setTimeout(() => {
          setIsTyping(false);
          const botResponse = getBotResponse(`Uploaded ${file.name}`);
          const botMessage: Message = {
            id: (Date.now() + 1).toString(),
            text: botResponse.text,
            sender: 'bot',
            timestamp: new Date(),
            suggestions: botResponse.suggestions,
          };
          setMessages((prev) => [...prev, botMessage]);
        }, 1200);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStartRecording = () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then((stream) => {
          recognition.current = new (window as any).webkitSpeechRecognition();
          recognition.current.continuous = false;
          recognition.current.interimResults = false;
          recognition.current.lang = 'en-IN';

          recognition.current.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            handleSend(transcript);
          };

          recognition.current.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
          };

          recognition.current.start();
          setIsRecording(true);
        })
        .catch((error) => {
          console.error('Error accessing microphone:', error);
        });
    } else {
      console.error('Speech recognition not supported in this browser.');
    }
  };

  const handleStopRecording = () => {
    if (recognition.current) {
      recognition.current.stop();
      setIsRecording(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={onOpen}
        className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-2xl shadow-2xl hover:shadow-blue-600/50 transition-all hover:scale-110 flex items-center justify-center z-40 group"
      >
        <MessageCircle className="w-7 h-7 group-hover:scale-110 transition-transform" />
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-full max-w-md bg-white rounded-3xl shadow-2xl z-50 flex flex-col h-[650px] max-h-[85vh] mx-4 sm:mx-0 animate-in slide-in-from-bottom-4 duration-300">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-6 rounded-t-3xl flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <Bot className="w-6 h-6" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-400 rounded-full border-2 border-white"></div>
          </div>
          <div>
            <div className="font-semibold text-lg">FixIT Assistant</div>
            <div className="text-xs text-blue-100 flex items-center gap-1.5">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              Online • Instant replies
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2.5 hover:bg-white/10 rounded-xl transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-gray-50 to-white">
        {messages.map((message) => (
          <div key={message.id}>
            <div
              className={`flex gap-3 ${
                message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm ${
                  message.sender === 'user'
                    ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white'
                    : 'bg-white text-blue-600 border border-blue-100'
                }`}
              >
                {message.sender === 'user' ? (
                  <User className="w-4 h-4" />
                ) : (
                  <Bot className="w-4 h-4" />
                )}
              </div>
              <div className="flex-1 max-w-[80%]">
                <div
                  className={`rounded-2xl px-5 py-3.5 shadow-sm ${
                    message.sender === 'user'
                      ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-tr-sm'
                      : 'bg-white text-gray-900 border border-gray-100 rounded-tl-sm'
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-line">{message.text}</p>
                </div>
                <p
                  className={`text-xs mt-1.5 px-1 ${
                    message.sender === 'user' ? 'text-right text-gray-500' : 'text-gray-500'
                  }`}
                >
                  {message.timestamp.toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
                
                {/* Suggestions */}
                {message.suggestions && message.sender === 'bot' && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {message.suggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => handleSend(suggestion)}
                        className="text-xs bg-blue-50 text-blue-600 px-4 py-2 rounded-xl hover:bg-blue-100 transition-colors border border-blue-100 font-medium"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex gap-3">
            <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm border border-blue-100">
              <Bot className="w-4 h-4 text-blue-600" />
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-5 py-4 shadow-sm">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-5 border-t border-gray-100 bg-white rounded-b-3xl">
        <div className="flex gap-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your message..."
            className="flex-1 px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
          />
          <button
            onClick={() => handleSend()}
            disabled={!inputValue.trim()}
            className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-3.5 rounded-2xl hover:shadow-lg hover:shadow-blue-600/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
          >
            <Send className="w-5 h-5" />
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-gray-100 text-gray-600 p-3.5 rounded-2xl hover:bg-gray-200 transition-colors"
          >
            <Paperclip className="w-5 h-5" />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            onClick={isRecording ? handleStopRecording : handleStartRecording}
            className="bg-gray-100 text-gray-600 p-3.5 rounded-2xl hover:bg-gray-200 transition-colors"
          >
            {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-3 text-center">
          Powered by FixIT AI • Always here to help 24/7
        </p>
      </div>
    </div>
  );
}