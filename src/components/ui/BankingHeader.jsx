import React, { useState, useEffect } from 'react';
import Icon from '../AppIcon';
import Button from './Button';

const BankingHeader = ({ isAuthenticated = false, userName = '', onSignOut, className = '' }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSecureConnection, setIsSecureConnection] = useState(true);
  const [sessionTimeLeft, setSessionTimeLeft] = useState(1800); // 30 minutes in seconds

  useEffect(() => {
    // Check if connection is secure
    setIsSecureConnection(window.location?.protocol === 'https:');
    
    // Session countdown timer
    const timer = setInterval(() => {
      setSessionTimeLeft(prev => {
        if (prev <= 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatSessionTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds?.toString()?.padStart(2, '0')}`;
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleChatHistory = () => {
    console.log('Opening chat history');
    setIsMobileMenuOpen(false);
  };

  const handleExportChat = () => {
    console.log('Exporting chat');
    setIsMobileMenuOpen(false);
  };

  const handleSettings = () => {
    console.log('Opening settings');
    setIsMobileMenuOpen(false);
  };

  const handleHelp = () => {
    console.log('Opening help');
    setIsMobileMenuOpen(false);
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 bg-background border-b border-border shadow-banking-sm ${className}`}>
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        {/* Logo Section */}
        <div className="flex items-center">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Icon name="Bot" size={20} color="white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-semibold text-foreground">BankBot AI</h1>
              <p className="text-xs text-muted-foreground">Your Banking Assistant</p>
            </div>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          <Button
            variant="ghost"
            onClick={handleChatHistory}
            iconName="MessageSquare"
            iconPosition="left"
            className="text-sm"
          >
            Chat History
          </Button>
          <Button
            variant="ghost"
            onClick={handleHelp}
            iconName="HelpCircle"
            iconPosition="left"
            className="text-sm"
          >
            Help
          </Button>
        </nav>

        {/* Session Status & User Info */}
        <div className="flex items-center space-x-4">
          {/* Security Status */}
          <div className="hidden sm:flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <Icon 
                name={isSecureConnection ? "Shield" : "ShieldAlert"} 
                size={16} 
                color={isSecureConnection ? "var(--color-success)" : "var(--color-warning)"} 
              />
              <span className="text-xs text-muted-foreground">
                {isSecureConnection ? "Secure" : "Unsecure"}
              </span>
            </div>
            
            {isAuthenticated && sessionTimeLeft > 0 && (
              <div className="flex items-center space-x-1 px-2 py-1 bg-muted rounded-md">
                <Icon name="Clock" size={14} color="var(--color-muted-foreground)" />
                <span className="text-xs text-muted-foreground">
                  {formatSessionTime(sessionTimeLeft)}
                </span>
              </div>
            )}
          </div>

          {/* User Authentication Status */}
          {isAuthenticated ? (
            <div className="flex items-center space-x-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-foreground">{userName || 'User'}</p>
                <p className="text-xs text-muted-foreground">Authenticated</p>
              </div>
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <Icon name="User" size={16} color="white" />
              </div>
            </div>
          ) : (
            <Button variant="outline" size="sm">
              Sign In
            </Button>
          )}

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleMobileMenu}
            className="md:hidden"
          >
            <Icon name={isMobileMenuOpen ? "X" : "Menu"} size={20} />
          </Button>

          {/* Desktop More Menu */}
          <div className="hidden md:block relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <Icon name="MoreVertical" size={20} />
            </Button>
            
            {isMobileMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-popover border border-border rounded-lg shadow-banking-md py-2 z-50">
                <button
                  onClick={handleExportChat}
                  className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-muted flex items-center space-x-2"
                >
                  <Icon name="Download" size={16} />
                  <span>Export Chat</span>
                </button>
                <button
                  onClick={handleSettings}
                  className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-muted flex items-center space-x-2"
                >
                  <Icon name="Settings" size={16} />
                  <span>Settings</span>
                </button>
                <hr className="my-2 border-border" />
                {isAuthenticated && (
                  <button
                    onClick={onSignOut}
                    className="w-full px-4 py-2 text-left text-sm text-error hover:bg-muted flex items-center space-x-2"
                  >
                    <Icon name="LogOut" size={16} />
                    <span>Sign Out</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-16 bg-background border-t border-border z-40">
          <div className="p-4 space-y-4">
            {/* Security Status Mobile */}
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center space-x-2">
                <Icon 
                  name={isSecureConnection ? "Shield" : "ShieldAlert"} 
                  size={16} 
                  color={isSecureConnection ? "var(--color-success)" : "var(--color-warning)"} 
                />
                <span className="text-sm text-foreground">
                  {isSecureConnection ? "Secure Connection" : "Unsecure Connection"}
                </span>
              </div>
              {isAuthenticated && sessionTimeLeft > 0 && (
                <span className="text-sm text-muted-foreground">
                  {formatSessionTime(sessionTimeLeft)}
                </span>
              )}
            </div>

            {/* Navigation Items */}
            <div className="space-y-2">
              <button
                onClick={handleChatHistory}
                className="w-full p-3 text-left text-foreground hover:bg-muted rounded-lg flex items-center space-x-3"
              >
                <Icon name="MessageSquare" size={20} />
                <span>Chat History</span>
              </button>
              
              <button
                onClick={handleExportChat}
                className="w-full p-3 text-left text-foreground hover:bg-muted rounded-lg flex items-center space-x-3"
              >
                <Icon name="Download" size={20} />
                <span>Export Chat</span>
              </button>
              
              <button
                onClick={handleSettings}
                className="w-full p-3 text-left text-foreground hover:bg-muted rounded-lg flex items-center space-x-3"
              >
                <Icon name="Settings" size={20} />
                <span>Settings</span>
              </button>
              
              <button
                onClick={handleHelp}
                className="w-full p-3 text-left text-foreground hover:bg-muted rounded-lg flex items-center space-x-3"
              >
                <Icon name="HelpCircle" size={20} />
                <span>Help & Support</span>
              </button>
            </div>

            {/* Sign Out Button */}
            {isAuthenticated && (
              <div className="pt-4 border-t border-border">
                <button
                  onClick={onSignOut}
                  className="w-full p-3 text-left text-error hover:bg-muted rounded-lg flex items-center space-x-3"
                >
                  <Icon name="LogOut" size={20} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default BankingHeader;