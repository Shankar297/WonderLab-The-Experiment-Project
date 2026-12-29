import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface Props {
  message?: string;
}

export const LoadingOverlay: React.FC<Props> = ({ message = 'Preparing experiment...' }) => {
  return (
    <div className="fixed inset-0 z-50 bg-background/90 backdrop-blur-lg flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center space-y-4 text-center"
      >
        <div className="relative w-16 h-16 flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 rounded-full border-2 border-transparent border-t-accent-blue border-r-accent-purple"
          />
          <Sparkles className="w-6 h-6 text-accent-blue animate-pulse" />
        </div>

        <p className="text-sm font-bold text-foreground font-mono animate-pulse">{message}</p>
      </motion.div>
    </div>
  );
};
