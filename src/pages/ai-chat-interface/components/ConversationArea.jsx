import React, { useEffect, useRef, useState } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const ConversationArea = ({ 
  messages = [], 
  isTyping = false, 
  onLoadMore, 
  hasMoreMessages = false,
  onMessageFeedback 
}) => {
  const messagesEndRef = useRef(null);
  const conversationRef = useRef(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef?.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleScroll = () => {
    if (conversationRef?.current) {
      const { scrollTop, scrollHeight, clientHeight } = conversationRef?.current;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
      setShowScrollButton(!isNearBottom);

      // Load more messages when scrolled to top
      if (scrollTop === 0 && hasMoreMessages && !isLoadingMore) {
        setIsLoadingMore(true);
        onLoadMore?.()?.finally(() => setIsLoadingMore(false));
      }
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    const conversationElement = conversationRef?.current;
    if (conversationElement) {
      conversationElement?.addEventListener('scroll', handleScroll);
      return () => conversationElement?.removeEventListener('scroll', handleScroll);
    }
  }, [hasMoreMessages, isLoadingMore]);

  const formatMessageDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday?.setDate(yesterday?.getDate() - 1);

    if (date?.toDateString() === today?.toDateString()) {
      return 'Today';
    } else if (date?.toDateString() === yesterday?.toDateString()) {
      return 'Yesterday';
    } else {
      return date?.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    }
  };

  const groupMessagesByDate = (messages) => {
    const groups = [];
    let currentDate = null;
    let currentGroup = [];

    messages?.forEach((message) => {
      const messageDate = formatMessageDate(message?.timestamp);
      
      if (messageDate !== currentDate) {
        if (currentGroup?.length > 0) {
          groups?.push({ date: currentDate, messages: currentGroup });
        }
        currentDate = messageDate;
        currentGroup = [message];
      } else {
        currentGroup?.push(message);
      }
    });

    if (currentGroup?.length > 0) {
      groups?.push({ date: currentDate, messages: currentGroup });
    }

    return groups;
  };

  const messageGroups = groupMessagesByDate(messages);

  return (
    <div className="flex-1 relative">
      {/* Conversation Messages */}
      <div
        ref={conversationRef}
        className="h-full overflow-y-auto px-4 py-6 space-y-1"
        style={{ paddingBottom: '120px' }}
      >
        {/* Load More Indicator */}
        {isLoadingMore && (
          <div className="flex justify-center py-4">
            <div className="flex items-center space-x-2 text-muted-foreground">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm">Loading more messages...</span>
            </div>
          </div>
        )}

        {/* Welcome Message */}
        {messages?.length === 0 && !isTyping && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
              <Icon name="Bot" size={32} color="var(--color-primary)" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Welcome to BankBot AI
              </h3>
              <p className="text-muted-foreground max-w-md">
                I'm here to help you with your banking needs. You can ask me about account balances, 
                transactions, find ATMs, or get help with any banking services.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center max-w-md">
              <span className="suggestion-pill">
                <Icon name="Wallet" size={14} className="mr-1" />
                Check Balance
              </span>
              <span className="suggestion-pill">
                <Icon name="ArrowRightLeft" size={14} className="mr-1" />
                Transfer Money
              </span>
              <span className="suggestion-pill">
                <Icon name="MapPin" size={14} className="mr-1" />
                Find ATM
              </span>
            </div>
          </div>
        )}

        {/* Message Groups */}
        {messageGroups?.map((group, groupIndex) => (
          <div key={groupIndex}>
            {/* Date Separator */}
            <div className="flex justify-center my-6">
              <div className="bg-muted px-3 py-1 rounded-full">
                <span className="text-xs font-medium text-muted-foreground">
                  {group?.date}
                </span>
              </div>
            </div>

            {/* Messages */}
            {group?.messages?.map((message) => (
              <MessageBubble
                key={message?.id}
                message={message?.content}
                isUser={message?.sender === 'user'}
                timestamp={message?.timestamp}
                onFeedback={onMessageFeedback}
                showActions={message?.sender !== 'user'}
              />
            ))}
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && <TypingIndicator />}

        {/* Scroll Anchor */}
        <div ref={messagesEndRef} />
      </div>
      {/* Scroll to Bottom Button */}
      {showScrollButton && (
        <div className="absolute bottom-4 right-4 z-10">
          <Button
            variant="outline"
            size="icon"
            onClick={scrollToBottom}
            className="rounded-full shadow-banking-md bg-background"
          >
            <Icon name="ArrowDown" size={20} />
          </Button>
        </div>
      )}
      {/* Connection Status */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
        <div className="bg-success/10 border border-success/20 px-3 py-1 rounded-full">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
            <span className="text-xs text-success font-medium">Connected</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConversationArea;