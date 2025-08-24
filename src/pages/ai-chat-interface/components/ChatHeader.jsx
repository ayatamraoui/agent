import React from 'react';
import { MoreHorizontal, Download, Trash2, Bot } from 'lucide-react';

const ChatHeader = ({ 
  onMenuClick, 
  onExportChat, 
  onClearHistory, 
  serviceLevel = 'assistance' 
}) => {
  const getServiceLevelInfo = () => {
    switch (serviceLevel) {
      case 'appointments':
        return {
          title: 'Appointment Booking',
          subtitle: 'Level 1: Schedule and manage your appointments',
          color: 'text-blue-600'
        };
      case 'complaints':
        return {
          title: 'Complaint Management', 
          subtitle: 'Level 2: Submit and track your complaints',
          color: 'text-orange-600'
        };
      case 'assistance':
      default:
        return {
          title: 'Banking Assistance',
          subtitle: 'Level 3: General banking support and guidance', 
          color: 'text-green-600'
        };
    }
  };

  const serviceInfo = getServiceLevelInfo();

  return (
    <div className="bg-white border-b border-border/20 px-4 py-3">
      <div className="flex items-center justify-between max-w-4xl mx-auto">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
            <Bot className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="font-semibold text-foreground">BankBot AI Assistant</h1>
            <div className="flex items-center space-x-2">
              <span className={`text-sm font-medium ${serviceInfo?.color}`}>
                {serviceInfo?.title}
              </span>
              <span className="text-xs text-muted-foreground">
                • {serviceInfo?.subtitle}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={onExportChat}
            className="p-2 hover:bg-muted/50 rounded-lg transition-colors"
            title="Export Chat"
          >
            <Download className="w-4 h-4 text-muted-foreground" />
          </button>
          <button
            onClick={onClearHistory}
            className="p-2 hover:bg-muted/50 rounded-lg transition-colors"
            title="Clear History"
          >
            <Trash2 className="w-4 h-4 text-muted-foreground" />
          </button>
          <button
            onClick={onMenuClick}
            className="p-2 hover:bg-muted/50 rounded-lg transition-colors"
            title="More Options"
          >
            <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;