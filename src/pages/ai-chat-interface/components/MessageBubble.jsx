import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const MessageBubble = ({ message, isUser, timestamp, onFeedback, showActions = true }) => {
  const [feedback, setFeedback] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const formatTime = (date) => {
    return new Date(date)?.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const handleFeedback = (type) => {
    setFeedback(type);
    onFeedback?.(type, message);
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  const shouldTruncate = message?.length > 300;
  const displayMessage = shouldTruncate && !isExpanded 
    ? message?.substring(0, 300) + '...' 
    : message;

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-xs sm:max-w-md lg:max-w-lg ${isUser ? 'ml-12' : 'mr-12'}`}>
        {/* Message Bubble */}
        <div
          className={`px-4 py-3 rounded-2xl ${
            isUser
              ? 'bg-primary text-primary-foreground rounded-br-md'
              : 'bg-card border border-border shadow-banking-sm rounded-bl-md'
          }`}
        >
          <p className={`text-sm leading-relaxed ${isUser ? 'text-primary-foreground' : 'text-foreground'}`}>
            {displayMessage}
          </p>
          
          {shouldTruncate && (
            <button
              onClick={toggleExpanded}
              className={`mt-2 text-xs underline ${
                isUser ? 'text-primary-foreground/80' : 'text-primary'
              }`}
            >
              {isExpanded ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>

        {/* Timestamp and Actions */}
        <div className={`flex items-center justify-between mt-2 px-1 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
          <span className="text-xs text-muted-foreground">
            {formatTime(timestamp)}
          </span>

          {/* AI Message Actions */}
          {!isUser && showActions && (
            <div className="flex items-center space-x-2">
              {feedback === null ? (
                <>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => handleFeedback('helpful')}
                    className="text-xs px-2 py-1 h-auto"
                  >
                    <Icon name="ThumbsUp" size={12} className="mr-1" />
                    Helpful
                  </Button>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => handleFeedback('not-helpful')}
                    className="text-xs px-2 py-1 h-auto"
                  >
                    <Icon name="ThumbsDown" size={12} className="mr-1" />
                    Not helpful
                  </Button>
                </>
              ) : (
                <div className="flex items-center space-x-1">
                  <Icon 
                    name={feedback === 'helpful' ? 'ThumbsUp' : 'ThumbsDown'} 
                    size={12} 
                    color="var(--color-success)" 
                  />
                  <span className="text-xs text-success">
                    Thank you for your feedback!
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;