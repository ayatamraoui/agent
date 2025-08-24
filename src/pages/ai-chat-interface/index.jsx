import React, { useState, useEffect } from 'react';
import BankingHeader from '../../components/ui/BankingHeader';
import ChatControlsMenu from '../../components/ui/ChatControlsMenu';
import ChatHeader from './components/ChatHeader';
import ConversationArea from './components/ConversationArea';
import MessageInput from './components/MessageInput';
import QuickActionChips from './components/QuickActionChips';
import { useAuth } from '../../contexts/AuthContext';
import { chatService, aiService, assistanceService } from '../../services/bankingService';

const AIChatInterface = () => {
  const { user, userProfile } = useAuth();
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showControlsMenu, setShowControlsMenu] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [hasMoreMessages, setHasMoreMessages] = useState(false);
  const [currentServiceLevel, setCurrentServiceLevel] = useState('assistance');
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [chatContext, setChatContext] = useState({});

  // Initialize chat with welcome message
  useEffect(() => {
    if (user && userProfile) {
      const welcomeMessage = {
        id: Date.now(),
        sender: 'ai',
        content: `Hello ${userProfile?.full_name || 'there'}! I'm BankBot, your AI banking assistant. I'm here to help you 24/7 with three levels of service:\n\n📅 **Level 1: Appointments** - Book, manage, and track your appointments\n📋 **Level 2: Complaints** - Submit and track complaints with resolution updates\n🎯 **Level 3: Banking Assistance** - Get help with accounts, transfers, cards, and general banking\n\nHow can I assist you today?`,
        timestamp: new Date(),
        service_level: 'assistance'
      };
      setMessages([welcomeMessage]);
    }
  }, [user, userProfile]);

  // Real-time message subscription
  useEffect(() => {
    if (!currentSessionId) return;

    const unsubscribe = chatService?.subscribeToMessages(
      { assistance_session_id: currentSessionId },
      (payload) => {
        if (payload?.eventType === 'INSERT' && payload?.new) {
          const newMessage = {
            id: payload?.new?.id,
            sender: payload?.new?.sender_type === 'customer' ? 'user' : 'ai',
            content: payload?.new?.message_content,
            timestamp: new Date(payload.new.created_at),
            service_level: payload?.new?.service_level
          };
          setMessages(prev => [...prev, newMessage]);
        }
      }
    );

    return unsubscribe;
  }, [currentSessionId]);

  const detectServiceLevel = (message) => {
    const lowerMessage = message?.toLowerCase() || '';
    
    // Appointment keywords
    if (lowerMessage?.includes('appointment') || lowerMessage?.includes('book') || 
        lowerMessage?.includes('schedule') || lowerMessage?.includes('meeting') ||
        lowerMessage?.includes('rendez-vous') || lowerMessage?.includes('rdv')) {
      return 'appointments';
    }
    
    // Complaint keywords
    if (lowerMessage?.includes('complaint') || lowerMessage?.includes('complain') || 
        lowerMessage?.includes('problem') || lowerMessage?.includes('issue') ||
        lowerMessage?.includes('réclamation') || lowerMessage?.includes('plainte')) {
      return 'complaints';
    }
    
    // Default to assistance for general banking questions
    return 'assistance';
  };

  const initializeSession = async (serviceLevel, message) => {
    try {
      if (serviceLevel === 'assistance') {
        // Start assistance session
        const sessionData = {
          customer_id: user?.id,
          category_id: null, // Will be determined based on message context
          session_title: `Chat Session - ${new Date()?.toLocaleString()}`
        };
        
        const session = await assistanceService?.startSession(sessionData);
        setCurrentSessionId(session?.id);
        return session?.id;
      }
      
      // For appointments and complaints, we'll handle them differently
      return null;
    } catch (error) {
      console.error('Error initializing session:', error);
      return null;
    }
  };

  const handleSendMessage = async (messageText, attachments = []) => {
    if (!messageText?.trim() && attachments?.length === 0) return;
    if (!user || !userProfile) {
      setMessages(prev => [...prev, {
        id: Date.now(),
        sender: 'ai',
        content: 'Please sign in to use the banking assistant.',
        timestamp: new Date()
      }]);
      return;
    }

    // Add user message to UI
    const userMessage = {
      id: Date.now(),
      sender: 'user',
      content: messageText,
      timestamp: new Date(),
      attachments
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);
    setShowQuickActions(false);

    try {
      // Detect service level from message
      const detectedServiceLevel = detectServiceLevel(messageText);
      setCurrentServiceLevel(detectedServiceLevel);

      // Initialize session if needed
      let sessionId = currentSessionId;
      if (!sessionId && detectedServiceLevel === 'assistance') {
        sessionId = await initializeSession(detectedServiceLevel, messageText);
      }

      // Save user message to database
      if (sessionId) {
        await chatService?.sendMessage({
          customer_id: user?.id,
          assistance_session_id: sessionId,
          service_level: detectedServiceLevel,
          message_content: messageText,
          sender_type: 'customer',
          sender_id: user?.id
        });
      }

      // Generate AI response
      const aiResponse = await aiService?.generateResponse(
        messageText, 
        detectedServiceLevel, 
        chatContext
      );

      // Add AI response to UI
      const aiMessage = {
        id: Date.now() + 1,
        sender: 'ai',
        content: aiResponse,
        timestamp: new Date(),
        service_level: detectedServiceLevel
      };

      setMessages(prev => [...prev, aiMessage]);

      // Save AI response to database
      if (sessionId) {
        await chatService?.sendMessage({
          customer_id: user?.id,
          assistance_session_id: sessionId,
          service_level: detectedServiceLevel,
          message_content: aiResponse,
          sender_type: 'agent',
          sender_id: null
        });
      }

    } catch (error) {
      console.error('Error handling message:', error);
      
      const errorMessage = {
        id: Date.now() + 1,
        sender: 'ai',
        content: 'I apologize, but I encountered an error processing your request. Please try again or contact customer support if the issue persists.',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
      setShowQuickActions(true);
    }
  };

  const handleQuickAction = (actionMessage) => {
    handleSendMessage(actionMessage);
  };

  const handleLoadMoreMessages = async () => {
    // Load more messages from database if needed
    if (!currentSessionId) return;
    
    try {
      const olderMessages = await chatService?.getMessages({
        assistance_session_id: currentSessionId
      });
      
      // Convert and add to messages state
      const convertedMessages = olderMessages?.map(msg => ({
        id: msg?.id,
        sender: msg?.sender_type === 'customer' ? 'user' : 'ai',
        content: msg?.message_content,
        timestamp: new Date(msg.created_at),
        service_level: msg?.service_level
      })) || [];

      setMessages(prev => [...convertedMessages, ...prev]);
      setHasMoreMessages(false);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const handleMessageFeedback = (feedbackType, message) => {
    console.log('Feedback received:', feedbackType, message);
    // Here you could send feedback to analytics service
  };

  const handleExportChat = () => {
    setShowControlsMenu(true);
  };

  const handleClearHistory = async () => {
    setMessages([]);
    setCurrentSessionId(null);
    setChatContext({});
    setShowQuickActions(true);
    
    // End current session if active
    if (currentSessionId) {
      try {
        await assistanceService?.endSession(currentSessionId);
      } catch (error) {
        console.error('Error ending session:', error);
      }
    }
  };

  const handleSignOut = () => {
    console.log('Signing out...');
    // Handle sign out logic would be in parent component
  };

  const handleAttachment = (attachments) => {
    console.log('Attachments added:', attachments);
  };

  // Updated quick action suggestions based on service level
  const getQuickActionSuggestions = () => {
    const baseActions = [
      'Check account balance',
      'Recent transactions',
      'Transfer money',
      'Find ATM locations'
    ];

    if (currentServiceLevel === 'appointments') {
      return [
        'Book an appointment',
        'Check available slots',
        'Cancel appointment',
        'Reschedule appointment'
      ];
    } else if (currentServiceLevel === 'complaints') {
      return [
        'File a complaint',
        'Track complaint status',
        'Complaint categories',
        'Escalate issue'
      ];
    }

    return baseActions;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Banking Header */}
      <BankingHeader
        isAuthenticated={!!user}
        userName={userProfile?.full_name}
        onSignOut={handleSignOut}
      />
      
      {/* Main Chat Interface */}
      <div className="flex flex-col h-screen pt-16">
        {/* Chat Header */}
        <ChatHeader
          onMenuClick={() => setShowControlsMenu(true)}
          onExportChat={handleExportChat}
          onClearHistory={handleClearHistory}
          serviceLevel={currentServiceLevel}
        />

        {/* Conversation Area */}
        <ConversationArea
          messages={messages}
          isTyping={isTyping}
          onLoadMore={handleLoadMoreMessages}
          hasMoreMessages={hasMoreMessages}
          onMessageFeedback={handleMessageFeedback}
        />

        {/* Quick Action Chips */}
        <QuickActionChips
          onActionSelect={handleQuickAction}
          isVisible={showQuickActions && messages?.length > 0}
          suggestions={getQuickActionSuggestions()}
        />

        {/* Message Input */}
        <MessageInput
          onSendMessage={handleSendMessage}
          onAttachment={handleAttachment}
          disabled={isTyping || !user}
          placeholder={
            !user 
              ? "Please sign in to chat..." 
              : currentServiceLevel === 'appointments' 
                ? "Ask about appointments, booking, or scheduling..."
                : currentServiceLevel === 'complaints'
                  ? "Describe your complaint or ask about complaint status..." :"Ask about accounts, transfers, cards, or any banking question..."
          }
        />
      </div>
      
      {/* Chat Controls Menu */}
      <ChatControlsMenu
        isOpen={showControlsMenu}
        onClose={() => setShowControlsMenu(false)}
        chatHistory={messages}
        onExportChat={(format, filename) => {
          console.log(`Chat exported as ${format}: ${filename}`);
          setShowControlsMenu(false);
        }}
        onClearHistory={() => {
          handleClearHistory();
          setShowControlsMenu(false);
        }}
        onToggleTheme={() => {
          console.log('Theme toggle requested');
        }}
      />
    </div>
  );
};

export default AIChatInterface;