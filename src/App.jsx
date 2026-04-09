import React, { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, Sun, Moon, Copy, RotateCcw, Bot, User } from 'lucide-react';
import './App.css';
import { generateText, generateImage } from './services/aiService';

function App() {
  const [messages, setMessages] = useState([
    {
      id: "1",
      role: "ai",
      content: "Hello! I am your AI assistant. How can I help you today? You can also type `/image <prompt>` to generate an image.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Adjust textarea height automatically
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [input]);

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    const newMessageId = Date.now().toString();
    const isImageCommand = userText.toLowerCase().startsWith('/image ');
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newUserMsg = {
      id: newMessageId,
      role: 'user',
      content: userText,
      timestamp
    };

    const newMessagesList = [...messages, newUserMsg];
    setMessages(newMessagesList);
    setIsLoading(true);

    try {
      if (isImageCommand) {
        const prompt = userText.substring(7).trim();
        const imageUrl = await generateImage(prompt);
        
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'ai',
          content: `Here is the image you requested for: "${prompt}"`,
          type: 'image',
          imageUrl: imageUrl,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      } else {
        // Text generation
        // Only pass valid roles and content to OpenRouter
        const apiMessages = newMessagesList
          .filter(m => m.type !== 'image')
          .map(m => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.content }));
          
        const aiResponse = await generateText(apiMessages);
        
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'ai',
          content: aiResponse,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'error',
        content: "Something went wrong. Please check your API keys and try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const clearChat = () => {
    setMessages([
      {
        id: "1",
        role: "ai",
        content: "Chat history cleared. How can I assist you now?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const insertImageCommand = () => {
    setInput('/image ');
    textareaRef.current?.focus();
  };

  return (
    <div className="app-container animate-fade-in">
      {/* Header */}
      <header className="chat-header">
        <div className="header-title">
          <Bot size={24} color={isDarkMode ? '#ffffff' : '#000000'} />
          Nexus AI
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={clearChat} title="Reset Chat">
            <RotateCcw size={18} />
          </button>
          <button className="icon-btn" onClick={() => setIsDarkMode(!isDarkMode)} title="Toggle Theme">
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="messages-area">
        {messages.map((msg) => (
          <div key={msg.id} className={`message-wrapper ${msg.role === 'error' ? 'ai' : msg.role}`}>
            <div className={`message-bubble ${msg.role}`}>
              {msg.content && <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>}
              {msg.type === 'image' && msg.imageUrl && (
                <img src={msg.imageUrl} alt="Generated UI" className="generated-image animate-fade-in" />
              )}
              
              <div className="timestamp">{msg.timestamp}</div>

              {msg.role !== 'error' && (
                <div className="message-actions">
                  <button className="icon-btn action-sm" onClick={() => copyToClipboard(msg.content)} title="Copy message">
                    <Copy size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="message-wrapper ai animate-fade-in">
            <div className="message-bubble ai">
              <div className="typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="input-area">
        <div className="input-container">
          <button 
            type="button" 
            className="icon-btn" 
            onClick={insertImageCommand}
            title="Generate Image (/image)"
            style={{ marginBottom: '4px' }}
          >
            <ImageIcon size={20} />
          </button>
          <textarea
            ref={textareaRef}
            className="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message Nexus AI..."
            disabled={isLoading}
            rows={1}
          />
          <button 
            className="send-btn" 
            onClick={handleSend} 
            disabled={!input.trim() || isLoading}
            style={{ marginBottom: '4px' }}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
