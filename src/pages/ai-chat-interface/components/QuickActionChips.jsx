import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const QuickActionChips = ({ onActionSelect, isVisible = true, suggestions = [] }) => {
  // Use provided suggestions or fall back to default
  const actionSuggestions = suggestions?.length > 0 ? suggestions : [
    'Check account balance',
    'Recent transactions', 
    'Transfer money',
    'Find ATM locations',
    'Book appointment',
    'File complaint'
  ];

  const handleChipClick = (suggestion) => {
    onActionSelect?.(suggestion);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="px-4 py-2 border-t border-border/10"
        >
          <div className="flex flex-wrap gap-2 max-w-4xl mx-auto">
            {actionSuggestions?.map((suggestion, index) => (
              <motion.button
                key={suggestion}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1,
                  transition: { delay: index * 0.1 }
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleChipClick(suggestion)}
                className="px-3 py-1.5 text-sm bg-primary/10 hover:bg-primary/20 text-primary rounded-full border border-primary/20 transition-all duration-200 hover:shadow-sm"
              >
                {suggestion}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default QuickActionChips;