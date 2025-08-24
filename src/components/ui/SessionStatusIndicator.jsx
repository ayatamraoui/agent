import React, { useState, useEffect } from 'react';
import Icon from '../AppIcon';

const SessionStatusIndicator = ({ 
  isAuthenticated = false, 
  sessionDuration = 1800, // 30 minutes default
  onSessionExpired,
  className = '' 
}) => {
  const [timeLeft, setTimeLeft] = useState(sessionDuration);
  const [isSecure, setIsSecure] = useState(true);
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    // Check connection security
    setIsSecure(window.location?.protocol === 'https:');
    
    if (!isAuthenticated) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        const newTime = prev - 1;
        
        // Show warning when 5 minutes left
        if (newTime === 300) {
          setShowWarning(true);
        }
        
        // Session expired
        if (newTime <= 0) {
          clearInterval(timer);
          onSessionExpired?.();
          return 0;
        }
        
        return newTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isAuthenticated, onSessionExpired]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds?.toString()?.padStart(2, '0')}`;
  };

  const getStatusColor = () => {
    if (!isAuthenticated) return 'var(--color-muted-foreground)';
    if (timeLeft <= 300) return 'var(--color-warning)'; // 5 minutes warning
    if (timeLeft <= 60) return 'var(--color-error)'; // 1 minute critical
    return 'var(--color-success)';
  };

  const getStatusText = () => {
    if (!isAuthenticated) return 'Not Authenticated';
    if (timeLeft <= 0) return 'Session Expired';
    if (timeLeft <= 60) return 'Session Expiring';
    if (timeLeft <= 300) return 'Session Warning';
    return 'Active Session';
  };

  const dismissWarning = () => {
    setShowWarning(false);
  };

  const extendSession = () => {
    setTimeLeft(sessionDuration);
    setShowWarning(false);
  };

  return (
    <>
      <div className={`flex items-center space-x-2 ${className}`}>
        {/* Security Indicator */}
        <div className="flex items-center space-x-1">
          <Icon 
            name={isSecure ? "Shield" : "ShieldAlert"} 
            size={16} 
            color={isSecure ? "var(--color-success)" : "var(--color-warning)"} 
          />
          <span className="hidden sm:inline text-xs text-muted-foreground">
            {isSecure ? "Secure" : "Unsecure"}
          </span>
        </div>

        {/* Session Status */}
        {isAuthenticated && (
          <div className="flex items-center space-x-1 px-2 py-1 bg-muted rounded-md">
            <div 
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: getStatusColor() }}
            />
            <Icon name="Clock" size={14} color="var(--color-muted-foreground)" />
            <span className="text-xs font-mono" style={{ color: getStatusColor() }}>
              {formatTime(timeLeft)}
            </span>
          </div>
        )}

        {/* Authentication Status */}
        <div className="flex items-center space-x-1">
          <Icon 
            name={isAuthenticated ? "UserCheck" : "UserX"} 
            size={16} 
            color={isAuthenticated ? "var(--color-success)" : "var(--color-muted-foreground)"} 
          />
          <span className="hidden lg:inline text-xs text-muted-foreground">
            {getStatusText()}
          </span>
        </div>
      </div>

      {/* Session Warning Modal */}
      {showWarning && isAuthenticated && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1150] p-4">
          <div className="bg-card border border-border rounded-lg shadow-banking-md max-w-md w-full p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-warning/10 rounded-full flex items-center justify-center">
                <Icon name="AlertTriangle" size={20} color="var(--color-warning)" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">Session Expiring Soon</h3>
                <p className="text-sm text-muted-foreground">
                  Your session will expire in {formatTime(timeLeft)}
                </p>
              </div>
            </div>
            
            <p className="text-sm text-muted-foreground mb-6">
              For your security, your banking session will automatically end soon. 
              Would you like to extend your session?
            </p>
            
            <div className="flex space-x-3">
              <button
                onClick={extendSession}
                className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                Extend Session
              </button>
              <button
                onClick={dismissWarning}
                className="flex-1 bg-muted text-muted-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-muted/80 transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SessionStatusIndicator;