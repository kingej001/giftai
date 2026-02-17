// 🦌 GiftFAI - Main App Component with Wallet Providers

import React, { useMemo } from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-phantom';
import { SolflareWalletAdapter } from '@solana/wallet-adapter-solflare';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { clusterApiUrl } from '@solana/web3.js';
import GiftFAI from './components/GiftFAI';
import { RPC_ENDPOINT, NETWORK } from './utils/solana';

// Import wallet adapter CSS
import '@solana/wallet-adapter-react-ui/styles.css';

function App() {
  // Determine network from environment
  const network = (NETWORK as WalletAdapterNetwork) || WalletAdapterNetwork.Devnet;

  // RPC endpoint configuration
  const endpoint = useMemo(() => {
    if (RPC_ENDPOINT && RPC_ENDPOINT !== '') {
      return RPC_ENDPOINT;
    }
    return clusterApiUrl(network);
  }, [network]);

  // Configure available wallets (Phantom and Solflare only)
  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter(),
    ],
    []
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <div className="min-h-screen bg-gradient-to-br from-boh-bg-gradient-start via-boh-bg-gradient-end to-boh-bg">
            <GiftFAI />
          </div>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

export default App;