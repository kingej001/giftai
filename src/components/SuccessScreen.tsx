// 🦌 Success Celebration Screen

import React, { useEffect, useState } from 'react';

interface SuccessScreenProps {
  successCount: number;
  totalCount: number;
  onReset: () => void;
}

const SuccessScreen: React.FC<SuccessScreenProps> = ({
  successCount,
  totalCount,
  onReset,
}) => {
  const [confetti, setConfetti] = useState<Array<{ id: number; left: number; delay: number }>>([]);

  useEffect(() => {
    // Generate confetti pieces
    const pieces = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
    }));
    setConfetti(pieces);
  }, []);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-boh-bg-gradient-start via-boh-bg-gradient-end to-boh-bg flex items-center justify-center z-50 p-4">
      {/* Confetti */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {confetti.map((piece) => (
          <div
            key={piece.id}
            className="absolute w-3 h-3 opacity-80"
            style={{
              left: `${piece.left}%`,
              top: '-20px',
              backgroundColor: ['#FFB6E5', '#D7B4FF', '#A2F7C2', '#FF9ECD'][piece.id % 4],
              animation: `confetti-fall ${3 + piece.delay}s ease-out infinite`,
              animationDelay: `${piece.delay}s`,
              borderRadius: piece.id % 2 === 0 ? '50%' : '2px',
            }}
          />
        ))}
      </div>

      {/* Success Card */}
      <div className="glass-card rounded-3xl p-8 sm:p-12 max-w-2xl w-full text-center shadow-card relative">
        {/* Success Icon */}
        <div className="mb-6 inline-block">
          <div className="w-24 h-24 bg-gradient-to-br from-boh-mint to-boh-success rounded-full flex items-center justify-center pulse-success shadow-glow-mint">
            <svg
              className="w-16 h-16 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>

        {/* Success Title */}
        <h2 className="text-4xl sm:text-5xl font-bold gradient-text mb-4">
          All gifts sent! 🎉
        </h2>

        {/* Emoji Celebration */}
        <div className="text-6xl mb-6 animate-bounce-slow">
          🦌💝✨
        </div>

        {/* Success Message */}
        <p className="text-xl text-boh-text font-medium mb-2">
          Successfully gifted to {successCount} out of {totalCount} recipients
        </p>

        <p className="text-lg text-boh-text-secondary mb-8">
          Thank you for spreading kindness in the BOHBOOverse! 🌟
        </p>

        {/* Stats Display */}
        <div className="bg-gradient-to-r from-boh-primary/10 to-boh-accent/10 rounded-2xl p-6 mb-8">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-boh-text-secondary mb-1">Successful</p>
              <p className="text-3xl font-bold text-boh-success">{successCount}</p>
            </div>
            <div>
              <p className="text-sm text-boh-text-secondary mb-1">Total</p>
              <p className="text-3xl font-bold text-boh-text">{totalCount}</p>
            </div>
          </div>
        </div>

        {/* Motivational Quote */}
        <div className="mb-8 p-4 bg-boh-mint/10 border border-boh-mint/30 rounded-xl">
          <p className="text-sm italic text-boh-text-secondary">
            "Kindness is the language which the deaf can hear and the blind can see."
          </p>
          <p className="text-xs text-boh-text-secondary mt-2">- Mark Twain</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={onReset}
            className="flex-1 px-8 py-4 bg-gradient-to-r from-boh-primary to-boh-accent text-white font-bold text-lg rounded-2xl hover:scale-105 transition-smooth shadow-glow-pink"
          >
            🎁 Send More Gifts
          </button>
          <a
            href="https://twitter.com/intent/tweet?text=Just%20sent%20bulk%20gifts%20to%20the%20BOHBOOverse%20community%20using%20GiftFAI!%20%F0%9F%A6%8C%F0%9F%92%9D%20%23BOHBOOverse%20%23SolanaNFT"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 px-8 py-4 bg-white border-2 border-boh-primary text-boh-primary font-bold text-lg rounded-2xl hover:bg-boh-primary/10 transition-smooth"
          >
            🐦 Share on Twitter
          </a>
        </div>

        {/* Footer Message */}
        <p className="mt-6 text-xs text-boh-text-secondary">
          Built with 💖 for the BOHBOOverse community
        </p>
      </div>
    </div>
  );
};

export default SuccessScreen;
