// 🦌 Header Component with Wallet Connection

import React from 'react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';

const Header: React.FC = () => {
  return (
    <header className="w-full py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo and Title */}
        <div className="flex items-center space-x-3">
          <div className="text-4xl sm:text-5xl animate-float">🦌</div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold gradient-text">
              GiftFAI
            </h1>
            <p className="text-sm text-boh-text-secondary font-medium">
              BOHBOOverse Gifting
            </p>
          </div>
        </div>

        {/* Wallet Connect Button */}
        <WalletMultiButton className="!rounded-2xl" />
      </div>
    </header>
  );
};

export default Header;
