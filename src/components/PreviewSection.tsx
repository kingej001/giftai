// 🦌 Recipients Preview Section

import React from 'react';
import { Recipient } from '../types';
import { calculateTotalAmount, formatNumber, truncateAddress } from '../utils/csv';

interface PreviewSectionProps {
  recipients: Recipient[];
}

const PreviewSection: React.FC<PreviewSectionProps> = ({ recipients }) => {
  const totalAmount = calculateTotalAmount(recipients);
  const previewRecipients = recipients.slice(0, 10);
  const hasMore = recipients.length > 10;

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-card">
        {/* Header Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {/* Total Recipients */}
          <div className="bg-gradient-to-br from-boh-primary/20 to-boh-accent/20 rounded-2xl p-4 text-center">
            <p className="text-sm text-boh-text-secondary font-medium mb-1">
              Total Recipients
            </p>
            <p className="text-3xl font-bold text-boh-text">
              {formatNumber(recipients.length)}
            </p>
          </div>

          {/* Total Amount */}
          <div className="bg-gradient-to-br from-boh-mint/20 to-boh-success/20 rounded-2xl p-4 text-center">
            <p className="text-sm text-boh-text-secondary font-medium mb-1">
              Total Amount
            </p>
            <p className="text-3xl font-bold text-boh-text">
              {formatNumber(totalAmount)}
            </p>
          </div>

          {/* Average Amount */}
          <div className="bg-gradient-to-br from-boh-accent/20 to-boh-primary/20 rounded-2xl p-4 text-center">
            <p className="text-sm text-boh-text-secondary font-medium mb-1">
              Average Amount
            </p>
            <p className="text-3xl font-bold text-boh-text">
              {formatNumber(totalAmount / recipients.length)}
            </p>
          </div>
        </div>

        {/* Preview Title */}
        <h3 className="text-xl font-bold text-boh-text mb-4">
          Preview (First 10 Recipients)
        </h3>

        {/* Recipients Table */}
        <div className="overflow-x-auto rounded-xl border border-boh-primary/20">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-boh-primary/10 to-boh-accent/10">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-boh-text uppercase tracking-wider">
                  #
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-boh-text uppercase tracking-wider">
                  Wallet Address
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-boh-text uppercase tracking-wider">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="bg-white/40 divide-y divide-boh-primary/10">
              {previewRecipients.map((recipient, index) => (
                <tr
                  key={index}
                  className="hover:bg-boh-primary/5 transition-colors"
                >
                  <td className="px-4 py-3 text-sm text-boh-text-secondary font-medium">
                    {index + 1}
                  </td>
                  <td className="px-4 py-3 text-sm font-mono text-boh-text">
                    <span className="hidden sm:inline">{recipient.wallet_address}</span>
                    <span className="sm:hidden">{truncateAddress(recipient.wallet_address, 6)}</span>
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-boh-text text-right">
                    {formatNumber(recipient.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* "And More" Indicator */}
        {hasMore && (
          <div className="mt-4 text-center">
            <p className="text-sm text-boh-text-secondary font-medium">
              ... and {recipients.length - 10} more recipients
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PreviewSection;
