// 🦌 GiftFAI - Main Component
// BOHBOOverse Bulk Token Gifting Application

import React, { useState, useCallback, useEffect } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import Header from './Header';
import UploadSection from './UploadSection';
import PreviewSection from './PreviewSection';
import ConfigPanel from './ConfigPanel';
import ProgressSection from './ProgressSection';
import SuccessScreen from './SuccessScreen';
import { Recipient, GiftingConfig, TransferResult, GiftingStatus } from '../types';
import {
  batchTransferTokens,
  checkTokenBalance,
  checkSolBalance,
  estimateTransactionCost,
  DEFAULT_DEVNET_MINT,
  validateRecipients,
} from '../utils/solana';
import { calculateTotalAmount } from '../utils/csv';

const GiftFAI: React.FC = () => {
  const { connection } = useConnection();
  const wallet = useWallet();

  // ========================================
  // STATE MANAGEMENT
  // ========================================

  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [config, setConfig] = useState<GiftingConfig>({
    tokenMint: DEFAULT_DEVNET_MINT,
    decimals: 6,
    batchSize: 8,
    delayMs: 800,
  });

  const [status, setStatus] = useState<GiftingStatus>(GiftingStatus.IDLE);
  const [results, setResults] = useState<TransferResult[]>([]);
  const [progress, setProgress] = useState({
    percentage: 0,
    successCount: 0,
    failedCount: 0,
  });

  const [error, setError] = useState<string | null>(null);
  const [balanceInfo, setBalanceInfo] = useState<{
    tokenBalance: number;
    solBalance: number;
  } | null>(null);

  // ========================================
  // EFFECTS
  // ========================================

  // Check balances when wallet connects or config changes
  useEffect(() => {
    const checkBalances = async () => {
      if (!wallet.publicKey || !config.tokenMint) return;

      try {
        const [tokenBal, solBal] = await Promise.all([
          checkTokenBalance(connection, wallet.publicKey, config.tokenMint, config.decimals),
          checkSolBalance(connection, wallet.publicKey),
        ]);

        setBalanceInfo({
          tokenBalance: tokenBal,
          solBalance: solBal,
        });
      } catch (error) {
        console.error('Error checking balances:', error);
      }
    };

    checkBalances();
  }, [wallet.publicKey, config.tokenMint, config.decimals, connection]);

  // ========================================
  // HANDLERS
  // ========================================

  /**
   * Handle CSV upload and recipient loading
   */
  const handleRecipientsLoaded = useCallback((loadedRecipients: Recipient[]) => {
    // Validate recipients
    const { valid, invalid } = validateRecipients(loadedRecipients);

    if (invalid.length > 0) {
      console.warn(`Found ${invalid.length} invalid recipients:`, invalid);
      setError(
        `Warning: ${invalid.length} invalid recipients were skipped. ${valid.length} valid recipients loaded.`
      );
    }

    if (valid.length === 0) {
      setError('No valid recipients found in CSV. Please check the format.');
      return;
    }

    setRecipients(valid);
    setStatus(GiftingStatus.PREVIEW);
    setError(null);
    setResults([]);
    setProgress({ percentage: 0, successCount: 0, failedCount: 0 });
  }, []);

  /**
   * Handle configuration changes
   */
  const handleConfigChange = useCallback((newConfig: GiftingConfig) => {
    setConfig(newConfig);
  }, []);

  /**
   * Start the gifting process
   */
  const startGifting = async () => {
    if (!wallet.publicKey || !wallet.signTransaction) {
      setError('Please connect your wallet first');
      return;
    }

    if (recipients.length === 0) {
      setError('No recipients loaded');
      return;
    }

    // Validation checks
    const totalAmount = calculateTotalAmount(recipients);
    const estimatedSol = estimateTransactionCost(recipients.length);

    if (balanceInfo) {
      if (balanceInfo.tokenBalance < totalAmount) {
        setError(
          `Insufficient token balance. You need ${totalAmount.toFixed(2)} but have ${balanceInfo.tokenBalance.toFixed(2)}`
        );
        return;
      }

      if (balanceInfo.solBalance < estimatedSol) {
        setError(
          `Insufficient SOL for transaction fees. You need ~${estimatedSol.toFixed(4)} SOL but have ${balanceInfo.solBalance.toFixed(4)} SOL`
        );
        return;
      }
    }

    setError(null);
    setStatus(GiftingStatus.GIFTING);
    setResults([]);
    setProgress({ percentage: 0, successCount: 0, failedCount: 0 });

    try {
      console.log('🎁 Starting bulk token transfer...');
      console.log(`Recipients: ${recipients.length}`);
      console.log(`Total Amount: ${totalAmount}`);
      console.log(`Token Mint: ${config.tokenMint}`);

      const transferResults = await batchTransferTokens(
        connection,
        wallet,
        config.tokenMint,
        recipients,
        config.decimals,
        config.batchSize,
        config.delayMs,
        (completed, total) => {
          const percentage = (completed / total) * 100;
          const successful = results.filter((r) => r.success).length;
          const failed = results.filter((r) => !r.success).length;

          setProgress({
            percentage,
            successCount: successful,
            failedCount: failed,
          });
        }
      );

      setResults(transferResults);

      const successful = transferResults.filter((r) => r.success).length;
      const failed = transferResults.filter((r) => !r.success).length;

      setProgress({
        percentage: 100,
        successCount: successful,
        failedCount: failed,
      });

      setStatus(GiftingStatus.COMPLETED);

      console.log('✅ Bulk transfer complete!');
      console.log(`Success: ${successful}, Failed: ${failed}`);
    } catch (err: any) {
      console.error('❌ Error during bulk transfer:', err);
      setError(err.message || 'An error occurred during the transfer');
      setStatus(GiftingStatus.ERROR);
    }
  };

  /**
   * Retry failed transfers
   */
  const retryFailed = useCallback(async () => {
    const failedRecipients = results
      .filter((r) => !r.success)
      .map((r) => ({
        wallet_address: r.address,
        amount: r.amount,
      }));

    if (failedRecipients.length === 0) return;

    setRecipients(failedRecipients);
    setResults([]);
    setProgress({ percentage: 0, successCount: 0, failedCount: 0 });
    setStatus(GiftingStatus.PREVIEW);
  }, [results]);

  /**
   * Reset to initial state
   */
  const resetApp = useCallback(() => {
    setRecipients([]);
    setResults([]);
    setProgress({ percentage: 0, successCount: 0, failedCount: 0 });
    setStatus(GiftingStatus.IDLE);
    setError(null);
  }, []);

  // ========================================
  // RENDER
  // ========================================

  const isGifting = status === GiftingStatus.GIFTING;
  const canStartGifting =
    recipients.length > 0 &&
    !isGifting &&
    wallet.publicKey &&
    config.tokenMint.length > 0;

  return (
    <div className="min-h-screen">
      <Header />

      <main className="container mx-auto px-4 pb-12 space-y-8">
        {/* Wallet Connection Notice */}
        {!wallet.publicKey && (
          <div className="max-w-3xl mx-auto">
            <div className="glass-card rounded-3xl p-6 text-center shadow-card">
              <div className="text-5xl mb-4">🦌</div>
              <h2 className="text-2xl font-bold text-boh-text mb-2">
                Welcome to GiftFAI!
              </h2>
              <p className="text-boh-text-secondary mb-4">
                Connect your wallet to start sending bulk gifts to the BOHBOOverse community
              </p>
              <div className="inline-block">
                <div className="wallet-adapter-button-trigger" />
              </div>
            </div>
          </div>
        )}

        {/* Main Content - Only show when wallet is connected */}
        {wallet.publicKey && (
          <>
            {/* Balance Display */}
            {balanceInfo && (
              <div className="max-w-3xl mx-auto">
                <div className="glass-card rounded-2xl p-4 shadow-card">
                  <div className="flex justify-between items-center text-sm">
                    <div>
                      <span className="text-boh-text-secondary">Token Balance: </span>
                      <span className="font-bold text-boh-text">
                        {balanceInfo.tokenBalance.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-boh-text-secondary">SOL Balance: </span>
                      <span className="font-bold text-boh-text">
                        {balanceInfo.solBalance.toFixed(4)} SOL
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="max-w-3xl mx-auto">
                <div className="bg-boh-error/20 border-2 border-boh-error rounded-2xl p-4 shadow-card">
                  <div className="flex items-start space-x-3">
                    <span className="text-2xl">⚠️</span>
                    <div>
                      <p className="font-semibold text-boh-error">Error</p>
                      <p className="text-sm text-boh-text">{error}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Upload CSV */}
            {status === GiftingStatus.IDLE && (
              <UploadSection
                onRecipientsLoaded={handleRecipientsLoaded}
                disabled={isGifting}
              />
            )}

            {/* Step 2: Preview Recipients */}
            {recipients.length > 0 && status !== GiftingStatus.IDLE && (
              <PreviewSection recipients={recipients} />
            )}

            {/* Step 3: Configure Settings */}
            {recipients.length > 0 && status !== GiftingStatus.IDLE && (
              <ConfigPanel
                config={config}
                onConfigChange={handleConfigChange}
                disabled={isGifting}
              />
            )}

            {/* Step 4: Start Gifting Button */}
            {recipients.length > 0 && status === GiftingStatus.PREVIEW && (
              <div className="max-w-3xl mx-auto text-center">
                <button
                  onClick={startGifting}
                  disabled={!canStartGifting}
                  className="w-full max-w-md px-12 py-6 bg-gradient-to-r from-boh-primary via-boh-accent to-boh-mint text-white text-2xl font-bold rounded-3xl hover:scale-105 transition-smooth shadow-glow-pink disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  🎁 Start Gifting to All
                </button>
                <p className="mt-4 text-sm text-boh-text-secondary">
                  This will send {recipients.length} transactions. Please don't close this window.
                </p>
              </div>
            )}

            {/* Step 5: Progress Tracking */}
            {(isGifting || results.length > 0) && status !== GiftingStatus.COMPLETED && (
              <ProgressSection
                isGifting={isGifting}
                percentage={progress.percentage}
                successCount={progress.successCount}
                failedCount={progress.failedCount}
                totalCount={recipients.length}
                results={results}
                onRetryFailed={retryFailed}
              />
            )}
          </>
        )}

        {/* Success Screen Overlay */}
        {status === GiftingStatus.COMPLETED && progress.failedCount === 0 && (
          <SuccessScreen
            successCount={progress.successCount}
            totalCount={recipients.length}
            onReset={resetApp}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-boh-text-secondary">
        <p>
          Built with 💖 by the BOHBOOverse community | Testing on Devnet - Be kind, spread kindness! 🦌✨
        </p>
        <p className="mt-2">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-boh-primary transition-colors"
          >
            GitHub
          </a>
          {' · '}
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-boh-primary transition-colors"
          >
            Twitter
          </a>
          {' · '}
          <a
            href="https://discord.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-boh-primary transition-colors"
          >
            Discord
          </a>
        </p>
      </footer>
    </div>
  );
};

export default GiftFAI;
