import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-card border border-border rounded-3xl p-8 space-y-6 shadow-xl">
        <div className="w-16 h-16 rounded-full bg-accent-purple/10 border border-accent-purple/30 flex items-center justify-center text-accent-purple mx-auto">
          <Sparkles className="w-8 h-8 animate-spin-slow" />
        </div>

        <div className="space-y-2">
          <span className="text-4xl font-black font-mono text-accent-purple">404</span>
          <h2 className="text-xl font-bold text-foreground">Lost in the Web Cosmos</h2>
          <p className="text-xs text-text-muted">
            The experiment you are looking for has faded into a parallel dimension.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-accent-blue text-white text-xs font-bold shadow-md hover:scale-105 transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Discovery Hub
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
