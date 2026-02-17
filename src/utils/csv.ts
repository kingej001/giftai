// 🦌 CSV Parsing and Export Utilities

import Papa from 'papaparse';
import { Recipient } from '../types';

/**
 * Parse CSV file and extract recipients
 * Expected format: wallet_address,amount
 * 
 * @param file - CSV file to parse
 * @returns Promise resolving to array of recipients
 */
export const parseCSV = (file: File): Promise<Recipient[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim().toLowerCase(),
      complete: (results) => {
        try {
          const recipients: Recipient[] = results.data.map((row: any) => ({
            wallet_address: (row.wallet_address || row['wallet address'] || '').trim(),
            amount: parseFloat(row.amount || '0'),
          }));

          // Filter out invalid entries
          const validRecipients = recipients.filter(
            (r) => r.wallet_address && r.amount > 0
          );

          if (validRecipients.length === 0) {
            reject(new Error('No valid recipients found in CSV. Please check format.'));
          } else {
            console.log(`✅ Parsed ${validRecipients.length} valid recipients from CSV`);
            resolve(validRecipients);
          }
        } catch (error) {
          reject(new Error('Failed to parse CSV: ' + (error as Error).message));
        }
      },
      error: (error) => {
        reject(new Error('CSV parsing error: ' + error.message));
      },
    });
  });
};

/**
 * Generate sample CSV content
 * Users can download this as a template
 */
export const generateSampleCSV = (): string => {
  const sampleData = [
    {
      wallet_address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
      amount: '100',
    },
    {
      wallet_address: '8zKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsV',
      amount: '50.5',
    },
    {
      wallet_address: '9aKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsW',
      amount: '25',
    },
    {
      wallet_address: 'AbKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsX',
      amount: '75.25',
    },
  ];

  return Papa.unparse(sampleData);
};

/**
 * Download CSV file
 * Creates a download link and triggers download
 * 
 * @param content - CSV content as string
 * @param filename - Desired filename
 */
export const downloadCSV = (content: string, filename: string): void => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};

/**
 * Export failed recipients to CSV
 * Allows users to retry failed transfers
 * 
 * @param recipients - Array of failed recipients
 * @returns CSV string
 */
export const exportFailedRecipients = (recipients: Recipient[]): string => {
  return Papa.unparse(recipients);
};

/**
 * Validate CSV file before parsing
 * Check file size, extension, etc.
 * 
 * @param file - File to validate
 * @returns Validation result
 */
export const validateCSVFile = (
  file: File
): { valid: boolean; error?: string } => {
  // Check file extension
  const validExtensions = ['.csv', '.txt'];
  const extension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));

  if (!validExtensions.includes(extension)) {
    return {
      valid: false,
      error: 'Invalid file type. Please upload a .csv file.',
    };
  }

  // Check file size (max 5MB)
  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File too large. Maximum size is 5MB.',
    };
  }

  // Check if file is empty
  if (file.size === 0) {
    return {
      valid: false,
      error: 'File is empty.',
    };
  }

  return { valid: true };
};

/**
 * Calculate total amount from recipients
 * @param recipients - Array of recipients
 * @returns Total amount
 */
export const calculateTotalAmount = (recipients: Recipient[]): number => {
  return recipients.reduce((sum, r) => sum + r.amount, 0);
};

/**
 * Format large numbers with commas
 * @param num - Number to format
 * @returns Formatted string
 */
export const formatNumber = (num: number): string => {
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 6,
  });
};

/**
 * Truncate wallet address for display
 * @param address - Full address
 * @param chars - Number of chars to show on each side
 * @returns Truncated address (e.g., "7xKXt...AsU")
 */
export const truncateAddress = (address: string, chars: number = 4): string => {
  if (address.length <= chars * 2) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
};
