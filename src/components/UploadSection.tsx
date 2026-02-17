// 🦌 CSV Upload Section Component

import React, { useCallback, useState } from 'react';
import { parseCSV, validateCSVFile, generateSampleCSV, downloadCSV } from '../utils/csv';
import { Recipient } from '../types';

interface UploadSectionProps {
  onRecipientsLoaded: (recipients: Recipient[]) => void;
  disabled?: boolean;
}

const UploadSection: React.FC<UploadSectionProps> = ({ onRecipientsLoaded, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle file drop
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      if (disabled) return;

      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        handleFile(files[0]);
      }
    },
    [disabled]
  );

  // Handle drag over
  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  // Handle drag enter
  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  // Handle drag leave
  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  // Handle file input change
  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        handleFile(files[0]);
      }
    },
    []
  );

  // Process uploaded file
  const handleFile = async (file: File) => {
    setError(null);
    setIsProcessing(true);

    try {
      // Validate file
      const validation = validateCSVFile(file);
      if (!validation.valid) {
        setError(validation.error || 'Invalid file');
        setIsProcessing(false);
        return;
      }

      // Parse CSV
      const recipients = await parseCSV(file);
      onRecipientsLoaded(recipients);
    } catch (err: any) {
      setError(err.message || 'Failed to parse CSV file');
      console.error('File processing error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Download sample CSV
  const handleDownloadSample = () => {
    const sampleCSV = generateSampleCSV();
    downloadCSV(sampleCSV, 'giftfai-sample.csv');
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="glass-card rounded-3xl p-8 sm:p-10 shadow-card">
        <h2 className="text-2xl sm:text-3xl font-bold text-boh-text text-center mb-6">
          Upload & Preview
        </h2>

        {/* Upload Area */}
        <div
          className={`file-upload-area relative rounded-2xl p-8 sm:p-12 text-center transition-smooth ${
            isDragging ? 'drag-active' : 'bg-white/40'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onClick={() => !disabled && document.getElementById('csv-file-input')?.click()}
        >
          <input
            type="file"
            id="csv-file-input"
            accept=".csv,.txt"
            onChange={handleFileInput}
            disabled={disabled}
            className="hidden"
          />

          {isProcessing ? (
            <div className="flex flex-col items-center space-y-4">
              <div className="w-16 h-16 border-4 border-boh-primary border-t-transparent rounded-full spinner"></div>
              <p className="text-boh-text-secondary font-medium">Processing CSV...</p>
            </div>
          ) : (
            <>
              {/* Upload Icon */}
              <div className="mb-4">
                <div className="inline-block p-6 bg-boh-mint/20 rounded-2xl">
                  <svg
                    className="w-12 h-12 text-boh-mint"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                </div>
              </div>

              <p className="text-lg font-semibold text-boh-text mb-2">
                Drag & Drop CSV Here
              </p>
              <p className="text-sm text-boh-text-secondary mb-4">
                or click to browse files
              </p>
              <p className="text-xs text-boh-text-secondary">
                CSV format: wallet_address, amount
              </p>
            </>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-4 p-4 bg-boh-error/20 border border-boh-error rounded-xl">
            <p className="text-boh-error text-sm font-medium">❌ {error}</p>
          </div>
        )}

        {/* Download Sample Button */}
        <div className="mt-6 text-center">
          <button
            onClick={handleDownloadSample}
            disabled={disabled}
            className="inline-flex items-center space-x-2 px-6 py-3 bg-white hover:bg-boh-primary/10 border-2 border-boh-primary text-boh-primary font-semibold rounded-xl transition-smooth hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <span>Download Sample CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadSection;
