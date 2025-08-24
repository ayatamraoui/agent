import React, { useState, useEffect } from 'react';
import Icon from '../AppIcon';
import Button from './Button';

const ChatControlsMenu = ({ 
  isOpen = false, 
  onClose, 
  chatHistory = [], 
  onExportChat,
  onClearHistory,
  onToggleTheme,
  className = '' 
}) => {
  const [exportFormat, setExportFormat] = useState('txt');
  const [isExporting, setIsExporting] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const timestamp = new Date()?.toISOString()?.split('T')?.[0];
      const filename = `bankbot-chat-${timestamp}.${exportFormat}`;
      
      let content = '';
      
      if (exportFormat === 'txt') {
        content = chatHistory?.map(msg => 
          `[${msg?.timestamp}] ${msg?.sender}: ${msg?.message}`
        )?.join('\n');
      } else if (exportFormat === 'json') {
        content = JSON.stringify(chatHistory, null, 2);
      }
      
      const blob = new Blob([content], { 
        type: exportFormat === 'json' ? 'application/json' : 'text/plain' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body?.appendChild(a);
      a?.click();
      document.body?.removeChild(a);
      URL.revokeObjectURL(url);
      
      onExportChat?.(exportFormat, filename);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleClearHistory = () => {
    onClearHistory?.();
    setShowClearConfirm(false);
    onClose?.();
  };

  const formatChatCount = () => {
    const count = chatHistory?.length;
    return `${count} message${count !== 1 ? 's' : ''}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1200] p-4">
      <div className={`bg-card border border-border rounded-lg shadow-banking-md w-full max-w-md ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
              <Icon name="Settings" size={16} color="var(--color-primary)" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Chat Controls</h2>
              <p className="text-sm text-muted-foreground">{formatChatCount()}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <Icon name="X" size={20} />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Export Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Icon name="Download" size={16} color="var(--color-foreground)" />
              <h3 className="font-medium text-foreground">Export Chat History</h3>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <label className="text-sm text-muted-foreground">Format:</label>
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e?.target?.value)}
                  className="px-3 py-1 border border-border rounded-md text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="txt">Text (.txt)</option>
                  <option value="json">JSON (.json)</option>
                </select>
              </div>
              
              <Button
                onClick={handleExport}
                loading={isExporting}
                disabled={chatHistory?.length === 0}
                iconName="Download"
                iconPosition="left"
                className="w-full"
              >
                {isExporting ? 'Exporting...' : 'Export Chat'}
              </Button>
            </div>
          </div>

          {/* History Management */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Icon name="Trash2" size={16} color="var(--color-foreground)" />
              <h3 className="font-medium text-foreground">History Management</h3>
            </div>
            
            {!showClearConfirm ? (
              <Button
                variant="outline"
                onClick={() => setShowClearConfirm(true)}
                disabled={chatHistory?.length === 0}
                iconName="Trash2"
                iconPosition="left"
                className="w-full"
              >
                Clear Chat History
              </Button>
            ) : (
              <div className="space-y-3 p-4 bg-error/5 border border-error/20 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Icon name="AlertTriangle" size={16} color="var(--color-error)" />
                  <p className="text-sm text-error font-medium">Confirm Clear History</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  This action cannot be undone. All chat messages will be permanently deleted.
                </p>
                <div className="flex space-x-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleClearHistory}
                    className="flex-1"
                  >
                    Clear All
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowClearConfirm(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Icon name="Zap" size={16} color="var(--color-foreground)" />
              <h3 className="font-medium text-foreground">Quick Actions</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  window.open('/help', '_blank');
                  onClose?.();
                }}
                iconName="HelpCircle"
                iconPosition="left"
              >
                Help
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onToggleTheme?.();
                  onClose?.();
                }}
                iconName="Palette"
                iconPosition="left"
              >
                Theme
              </Button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border bg-muted/30">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>BankBot AI v1.0</span>
            <span>Last updated: {new Date()?.toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatControlsMenu;