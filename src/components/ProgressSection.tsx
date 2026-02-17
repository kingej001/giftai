// 🦌 Progress Tracking Section

import React from 'react';
import { TransferResult } from '../types';
import { getExplorerUrl } from '../utils/solana';
import { truncateAddress, exportFailedRecipients, downloadCSV } from '../utils/csv';

interface ProgressSectionProps {
  isGifting: boolean;
  percentage: number;
  successCount: number;
  failedCount: number;
  totalCount: number;
  results: TransferResult[];
  onRetryFailed: () => void;
}

const ProgressSection: React.FC<ProgressSectionProps> = ({
  isGifting,
  percentage,
  successCount,
  failedCount,
  totalCount,
  results,
  onRetryFailed,
}) => {
  const failedResults = results.filter((r) => !r.success);
  const successfulResults = results.filter((r) => r.success);

  const handleDownloadFailed = () => {
    const failedRecipients = failedResults.map((r) => ({
      wallet_address: r.address,
      amount: r.amount,
    }));
    const csv = exportFailedRecipients(failedRecipients);
    downloadCSV(csv, 'giftfai-failed.csv');
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Progress Bar */}
      {(isGifting || results.length > 0) && (
        <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-card">
          <h3 className="text-2xl font-bold text-boh-text mb-6 text-center">
            🎁 Gifting Progress
          </h3>

          {/* Progress Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <p className="text-sm text-boh-text-secondary mb-1">Success</p>
              <p className="text-2xl font-bold text-boh-success">{successCount}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-boh-text-secondary mb-1">Failed</p>
              <p className="text-2xl font-bold text-boh-error">{failedCount}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-boh-text-secondary mb-1">Total</p>
              <p className="text-2xl font-bold text-boh-text">{totalCount}</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="relative w-full h-8 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                isGifting ? 'progress-bar-animated' : 'bg-gradient-to-r from-boh-primary to-boh-mint'
              }`}
              style={{ width: `${percentage}%` }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-bold text-boh-text">
                {percentage.toFixed(1)}%
              </span>
            </div>
          </div>

          {isGifting && (
            <p className="text-center text-sm text-boh-text-secondary mt-4 animate-pulse">
              Processing transfers... Please don't close this window
            </p>
          )}
        </div>
      )}

      {/* Transaction Log */}
      {successfulResults.length > 0 && (
        <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-card">
          <h3 className="text-xl font-bold text-boh-text mb-4">
            ✅ Successful Transfers ({successfulResults.length})
          </h3>
          <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
            {successfulResults.slice(-10).reverse().map((result, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-boh-success/10 border border-boh-success/30 rounded-xl hover:bg-boh-success/20 transition-smooth"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-mono text-boh-text truncate">
                    {truncateAddress(result.address, 8)}
                  </p>
                  <p className="text-xs text-boh-text-secondary">
                    Amount: {result.amount}
                  </p>
                </div>
                {result.signature && (
                  <a
                    href={getExplorerUrl(result.signature)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-4 px-3 py-1 bg-boh-success text-white text-xs font-semibold rounded-lg hover:bg-boh-success/80 transition-smooth"
                  >
                    View Tx
                  </a>
                )}
              </div>
            ))}
          </div>
          {successfulResults.length > 10 && (
            <p className="text-xs text-boh-text-secondary text-center mt-3">
              Showing last 10 of {successfulResults.length} successful transfers
            </p>
          )}
        </div>
      )}

      {/* Failed Transfers */}
      {failedResults.length > 0 && (
        <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-card">
          <h3 className="text-xl font-bold text-boh-error mb-4">
            ❌ Failed Transfers ({failedResults.length})
          </h3>
          <div className="max-h-64 overflow-y-auto space-y-2 pr-2 mb-4">
            {failedResults.map((result, index) => (
              <div
                key={index}
                className="p-3 bg-boh-error/10 border border-boh-error/30 rounded-xl"
              >
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-mono text-boh-text">
                    {truncateAddress(result.address, 8)}
                  </p>
                  <p className="text-xs font-semibold text-boh-text-secondary">
                    Amount: {result.amount}
                  </p>
                </div>
                <p className="text-xs text-boh-error">{result.error}</p>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onRetryFailed}
              disabled={isGifting}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-boh-primary to-boh-accent text-white font-bold rounded-xl hover:scale-105 transition-smooth disabled:opacity-50 disabled:cursor-not-allowed shadow-glow-pink"
            >
              🔄 Retry Failed Transfers
            </button>
            <button
              onClick={handleDownloadFailed}
              className="flex-1 px-6 py-3 bg-white border-2 border-boh-error text-boh-error font-bold rounded-xl hover:bg-boh-error/10 transition-smooth"
            >
              📥 Download Failed CSV
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgressSection;
