// 🦌 GiftFAI Type Definitions

export interface Recipient {
  wallet_address: string;
  amount: number;
}

export interface TransferResult {
  address: string;
  amount: number;
  signature?: string;
  success: boolean;
  error?: string;
}

export interface GiftingConfig {
  tokenMint: string;
  decimals: number;
  batchSize: number;
  delayMs: number;
}

export interface ProgressState {
  isGifting: boolean;
  currentBatch: number;
  totalBatches: number;
  successCount: number;
  failedCount: number;
  percentage: number;
}

export interface AppState {
  recipients: Recipient[];
  config: GiftingConfig;
  progress: ProgressState;
  results: TransferResult[];
  error: string | null;
}

export enum GiftingStatus {
  IDLE = 'idle',
  UPLOADING = 'uploading',
  PREVIEW = 'preview',
  GIFTING = 'gifting',
  COMPLETED = 'completed',
  ERROR = 'error',
}
