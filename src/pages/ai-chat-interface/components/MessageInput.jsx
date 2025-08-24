import React, { useState, useRef, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const MessageInput = ({ onSendMessage, onAttachment, disabled = false, placeholder = "Type your message..." }) => {
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (textareaRef?.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef?.current?.scrollHeight, 120)}px`;
    }
  }, [message]);

  const handleSend = () => {
    if (message?.trim() || attachments?.length > 0) {
      onSendMessage(message?.trim(), attachments);
      setMessage('');
      setAttachments([]);
    }
  };

  const handleKeyPress = (e) => {
    if (e?.key === 'Enter' && !e?.shiftKey) {
      e?.preventDefault();
      handleSend();
    }
  };

  const handleAttachment = (e) => {
    const files = Array.from(e?.target?.files);
    const newAttachments = files?.map(file => ({
      id: Date.now() + Math.random(),
      file,
      name: file?.name,
      size: file?.size,
      type: file?.type
    }));
    
    setAttachments(prev => [...prev, ...newAttachments]);
    onAttachment?.(newAttachments);
    
    // Reset file input
    if (fileInputRef?.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (id) => {
    setAttachments(prev => prev?.filter(att => att?.id !== id));
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    // Voice recording logic would go here
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i))?.toFixed(2)) + ' ' + sizes?.[i];
  };

  return (
    <div className="sticky bottom-0 bg-background border-t border-border p-4">
      {/* Attachments Preview */}
      {attachments?.length > 0 && (
        <div className="mb-3 space-y-2">
          {attachments?.map((attachment) => (
            <div key={attachment?.id} className="flex items-center justify-between bg-muted rounded-lg p-2">
              <div className="flex items-center space-x-2">
                <Icon name="Paperclip" size={16} color="var(--color-muted-foreground)" />
                <div>
                  <p className="text-sm font-medium text-foreground">{attachment?.name}</p>
                  <p className="text-xs text-muted-foreground">{formatFileSize(attachment?.size)}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeAttachment(attachment?.id)}
                className="h-6 w-6"
              >
                <Icon name="X" size={14} />
              </Button>
            </div>
          ))}
        </div>
      )}
      {/* Input Area */}
      <div className="flex items-end space-x-3">
        {/* Attachment Button */}
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => fileInputRef?.current?.click()}
            disabled={disabled}
            className="shrink-0"
          >
            <Icon name="Paperclip" size={20} />
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleAttachment}
            className="hidden"
            accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
          />
        </div>

        {/* Message Input */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e?.target?.value)}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            disabled={disabled}
            className="w-full min-h-[44px] max-h-[120px] px-4 py-3 pr-12 bg-input border border-border rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground placeholder:text-muted-foreground"
            rows={1}
          />
          
          {/* Character Count */}
          {message?.length > 0 && (
            <div className="absolute bottom-1 right-1 text-xs text-muted-foreground bg-background px-1 rounded">
              {message?.length}
            </div>
          )}
        </div>

        {/* Voice/Send Button */}
        {message?.trim() || attachments?.length > 0 ? (
          <Button
            onClick={handleSend}
            disabled={disabled}
            size="icon"
            className="shrink-0 w-11 h-11 rounded-full"
          >
            <Icon name="Send" size={20} />
          </Button>
        ) : (
          <Button
            variant={isRecording ? "destructive" : "ghost"}
            size="icon"
            onClick={toggleRecording}
            disabled={disabled}
            className="shrink-0 w-11 h-11 rounded-full"
          >
            <Icon name={isRecording ? "Square" : "Mic"} size={20} />
          </Button>
        )}
      </div>
      {/* Recording Indicator */}
      {isRecording && (
        <div className="flex items-center justify-center mt-3 p-2 bg-error/10 rounded-lg">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-error rounded-full animate-pulse"></div>
            <span className="text-sm text-error font-medium">Recording... Tap to stop</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageInput;