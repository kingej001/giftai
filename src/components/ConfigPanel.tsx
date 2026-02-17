// 🦌 Configuration Panel Component

import React from 'react';
import { GiftingConfig } from '../types';
import { DEFAULT_DEVNET_MINT } from '../utils/solana';

interface ConfigPanelProps {
  config: GiftingConfig;
  onConfigChange: (config: GiftingConfig) => void;
  disabled?: boolean;
}

const ConfigPanel: React.FC<ConfigPanelProps> = ({ config, onConfigChange, disabled }) => {
  const handleChange = (field: keyof GiftingConfig, value: string | number) => {
    onConfigChange({
      ...config,
      [field]: value,
    });
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-card">
        <h3 className="text-2xl font-bold text-boh-text mb-6 text-center">
          ⚙️ Token Settings
        </h3>

        <div className="space-y-6">
          {/* Token Mint Address */}
          <div>
            <label className="block text-sm font-semibold text-boh-text mb-2">
              SPL Token Mint Address
            </label>
            <input
              type="text"
              value={config.tokenMint}
              onChange={(e) => handleChange('tokenMint', e.target.value)}
              disabled={disabled}
              placeholder={DEFAULT_DEVNET_MINT}
              className="w-full px-4 py-3 bg-white/60 border-2 border-boh-primary/30 rounded-xl text-boh-text font-mono text-sm focus:border-boh-primary focus:outline-none transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <p className="mt-2 text-xs text-boh-text-secondary">
              The SPL token you want to gift (must match token in your wallet)
            </p>
          </div>

          {/* Token Decimals */}
          <div>
            <label className="block text-sm font-semibold text-boh-text mb-2">
              Token Decimals
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="number"
                value={config.decimals}
                onChange={(e) => handleChange('decimals', parseInt(e.target.value) || 0)}
                disabled={disabled}
                min="0"
                max="18"
                className="flex-1 px-4 py-3 bg-white/60 border-2 border-boh-primary/30 rounded-xl text-boh-text font-semibold text-center focus:border-boh-primary focus:outline-none transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <div className="flex space-x-2">
                <button
                  onClick={() => handleChange('decimals', 6)}
                  disabled={disabled}
                  className="px-4 py-2 bg-boh-primary/20 hover:bg-boh-primary/30 text-boh-text font-medium rounded-lg transition-smooth disabled:opacity-50"
                >
                  6
                </button>
                <button
                  onClick={() => handleChange('decimals', 9)}
                  disabled={disabled}
                  className="px-4 py-2 bg-boh-primary/20 hover:bg-boh-primary/30 text-boh-text font-medium rounded-lg transition-smooth disabled:opacity-50"
                >
                  9
                </button>
              </div>
            </div>
            <p className="mt-2 text-xs text-boh-text-secondary">
              Most SPL tokens use 6 or 9 decimals
            </p>
          </div>

          {/* Batch Size */}
          <div>
            <label className="block text-sm font-semibold text-boh-text mb-2">
              Batch Size: {config.batchSize} transfers/batch
            </label>
            <input
              type="range"
              value={config.batchSize}
              onChange={(e) => handleChange('batchSize', parseInt(e.target.value))}
              disabled={disabled}
              min="4"
              max="12"
              step="1"
              className="w-full h-2 bg-gradient-to-r from-boh-primary to-boh-accent rounded-full appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: `linear-gradient(to right, #FFB6E5 0%, #D7B4FF ${
                  ((config.batchSize - 4) / (12 - 4)) * 100
                }%, #E8E8E8 ${((config.batchSize - 4) / (12 - 4)) * 100}%, #E8E8E8 100%)`,
              }}
            />
            <div className="flex justify-between mt-2">
              <span className="text-xs text-boh-text-secondary">4 (Slower)</span>
              <span className="text-xs text-boh-text-secondary">12 (Faster)</span>
            </div>
            <p className="mt-2 text-xs text-boh-text-secondary">
              How many transfers to process in parallel per batch
            </p>
          </div>

          {/* Delay Between Batches */}
          <div>
            <label className="block text-sm font-semibold text-boh-text mb-2">
              Delay Between Batches: {config.delayMs}ms
            </label>
            <input
              type="range"
              value={config.delayMs}
              onChange={(e) => handleChange('delayMs', parseInt(e.target.value))}
              disabled={disabled}
              min="500"
              max="2000"
              step="100"
              className="w-full h-2 bg-gradient-to-r from-boh-mint to-boh-primary rounded-full appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: `linear-gradient(to right, #A2F7C2 0%, #FFB6E5 ${
                  ((config.delayMs - 500) / (2000 - 500)) * 100
                }%, #E8E8E8 ${((config.delayMs - 500) / (2000 - 500)) * 100}%, #E8E8E8 100%)`,
              }}
            />
            <div className="flex justify-between mt-2">
              <span className="text-xs text-boh-text-secondary">500ms (Faster)</span>
              <span className="text-xs text-boh-text-secondary">2000ms (Safer)</span>
            </div>
            <p className="mt-2 text-xs text-boh-text-secondary">
              Wait time between batches to avoid rate limits
            </p>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 p-4 bg-boh-mint/10 border border-boh-mint/30 rounded-xl">
          <div className="flex items-start space-x-3">
            <span className="text-2xl">💡</span>
            <div>
              <p className="text-sm font-semibold text-boh-text mb-1">Pro Tips</p>
              <ul className="text-xs text-boh-text-secondary space-y-1 list-disc list-inside">
                <li>Larger batch size = faster, but may hit rate limits</li>
                <li>Increase delay if you see transaction failures</li>
                <li>Ensure you have enough SOL for transaction fees</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfigPanel;
