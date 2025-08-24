import React from 'react';
import Icon from '../../../components/AppIcon';

const TypingIndicator = ({ estimatedTime = 3 }) => {
  return (
    <div className="flex justify-start mb-4">
      <div className="max-w-xs sm:max-w-md lg:max-w-lg mr-12">
        <div className="bg-card border border-border shadow-banking-sm px-4 py-3 rounded-2xl rounded-bl-md">
          <div className="flex items-center space-x-3">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
            <span className="text-sm text-muted-foreground">BankBot is typing...</span>
          </div>
          
          {estimatedTime > 0 && (
            <div className="flex items-center space-x-2 mt-2">
              <Icon name="Clock" size={12} color="var(--color-muted-foreground)" />
              <span className="text-xs text-muted-foreground">
                Estimated response time: {estimatedTime}s
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;