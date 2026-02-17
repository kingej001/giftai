// 🦌 Solana Blockchain Utilities

import { Connection, PublicKey, Transaction } from '@solana/web3.js';
import {
  getOrCreateAssociatedTokenAccount,
  createTransferInstruction,
  TOKEN_PROGRAM_ID,
} from '@solana/spl-token';
import { Recipient, TransferResult } from '../types';

// ========================================
// NETWORK CONFIGURATION
// ========================================

export const NETWORK = process.env.REACT_APP_NETWORK || 'devnet';
export const RPC_ENDPOINT =
  process.env.REACT_APP_RPC_ENDPOINT || 'https://api.devnet.solana.com';

// Devnet test token mint (replace with your actual token mint)
// For testing, you can create a token on Devnet using spl-token CLI
export const DEFAULT_DEVNET_MINT = '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU'; // Example: USDC-Dev

// ========================================
// EXPLORER UTILITIES
// ========================================

/**
 * Get Solana Explorer URL for a transaction signature
 * @param signature - Transaction signature
 * @param network - Network name (devnet, testnet, mainnet-beta)
 * @returns URL to view transaction on Solana Explorer
 */
export const getExplorerUrl = (
  signature: string,
  network: string = NETWORK
): string => {
  const cluster = network === 'mainnet-beta' ? '' : `?cluster=${network}`;
  return `https://explorer.solana.com/tx/${signature}${cluster}`;
};

/**
 * Get Solana Explorer URL for a wallet address
 */
export const getAddressExplorerUrl = (
  address: string,
  network: string = NETWORK
): string => {
  const cluster = network === 'mainnet-beta' ? '' : `?cluster=${network}`;
  return `https://explorer.solana.com/address/${address}${cluster}`;
};

// ========================================
// VALIDATION UTILITIES
// ========================================

/**
 * Validate if a string is a valid Solana address
 * @param address - Address to validate
 * @returns true if valid, false otherwise
 */
export const isValidSolanaAddress = (address: string): boolean => {
  try {
    new PublicKey(address);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validate batch of recipients
 * @param recipients - Array of recipients to validate
 * @returns Object with validation results
 */
export const validateRecipients = (
  recipients: Recipient[]
): {
  valid: Recipient[];
  invalid: { recipient: Recipient; reason: string }[];
} => {
  const valid: Recipient[] = [];
  const invalid: { recipient: Recipient; reason: string }[] = [];

  recipients.forEach((recipient) => {
    if (!recipient.wallet_address || recipient.wallet_address.trim() === '') {
      invalid.push({ recipient, reason: 'Empty wallet address' });
    } else if (!isValidSolanaAddress(recipient.wallet_address)) {
      invalid.push({ recipient, reason: 'Invalid Solana address' });
    } else if (!recipient.amount || recipient.amount <= 0) {
      invalid.push({ recipient, reason: 'Invalid amount (must be > 0)' });
    } else {
      valid.push(recipient);
    }
  });

  return { valid, invalid };
};

// ========================================
// TOKEN TRANSFER LOGIC
// ========================================

/**
 * Transfer SPL tokens to a single recipient
 * This function handles:
 * - Creating/fetching Associated Token Accounts (ATAs)
 * - Building the transfer instruction
 * - Sending and confirming the transaction
 * 
 * @param connection - Solana connection object
 * @param wallet - Connected wallet (from wallet-adapter)
 * @param tokenMint - SPL token mint address
 * @param recipient - Recipient data (address + amount)
 * @param decimals - Token decimals (usually 6 or 9)
 * @returns TransferResult with success/failure info
 */
export const transferTokens = async (
  connection: Connection,
  wallet: any,
  tokenMint: string,
  recipient: Recipient,
  decimals: number
): Promise<TransferResult> => {
  try {
    // Ensure wallet is connected
    if (!wallet.publicKey) {
      throw new Error('Wallet not connected');
    }

    const mintPublicKey = new PublicKey(tokenMint);
    const recipientPublicKey = new PublicKey(recipient.wallet_address);

    console.log(`🎁 Sending ${recipient.amount} tokens to ${recipient.wallet_address.slice(0, 8)}...`);

    // Get or create sender's Associated Token Account
    const senderTokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      wallet as any, // wallet-adapter provides required signing interface
      mintPublicKey,
      wallet.publicKey
    );

    console.log(`✅ Sender ATA: ${senderTokenAccount.address.toBase58()}`);

    // Get or create recipient's Associated Token Account
    // This will create the account if it doesn't exist
    const recipientTokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      wallet as any,
      mintPublicKey,
      recipientPublicKey
    );

    console.log(`✅ Recipient ATA: ${recipientTokenAccount.address.toBase58()}`);

    // Calculate amount with proper decimals
    // e.g., 100 tokens with 6 decimals = 100 * 10^6 = 100000000
    const amount = Math.floor(recipient.amount * Math.pow(10, decimals));

    // Create the transfer instruction
    const transferInstruction = createTransferInstruction(
      senderTokenAccount.address,  // Source token account
      recipientTokenAccount.address, // Destination token account
      wallet.publicKey,             // Owner of source account
      amount,                       // Amount (in smallest unit)
      [],                          // Multi-signers (empty for single signer)
      TOKEN_PROGRAM_ID             // SPL Token program ID
    );

    // Build the transaction
    const transaction = new Transaction().add(transferInstruction);

    // Send the transaction
    // wallet.sendTransaction handles:
    // - Getting recent blockhash
    // - Signing with wallet
    // - Sending to network
    const signature = await wallet.sendTransaction(transaction, connection, {
      skipPreflight: false,      // Set to true for faster sends (but less safety)
      preflightCommitment: 'confirmed',
    });

    console.log(`📝 Transaction sent: ${signature}`);

    // Wait for transaction confirmation
    await connection.confirmTransaction(signature, 'confirmed');

    console.log(`✅ Transaction confirmed: ${signature}`);

    return {
      address: recipient.wallet_address,
      amount: recipient.amount,
      signature,
      success: true,
    };
  } catch (error: any) {
    console.error(`❌ Transfer failed for ${recipient.wallet_address}:`, error);
    
    // Parse common errors for user-friendly messages
    let errorMessage = error.message || 'Unknown error';
    
    if (errorMessage.includes('insufficient funds')) {
      errorMessage = 'Insufficient token balance';
    } else if (errorMessage.includes('blockhash')) {
      errorMessage = 'Network error - please try again';
    } else if (errorMessage.includes('0x1')) {
      errorMessage = 'Insufficient SOL for transaction fee';
    }

    return {
      address: recipient.wallet_address,
      amount: recipient.amount,
      success: false,
      error: errorMessage,
    };
  }
};

// ========================================
// BATCH TRANSFER LOGIC
// ========================================

/**
 * Batch transfer tokens to multiple recipients
 * Processes recipients in batches with delays to avoid rate limits
 * 
 * @param connection - Solana connection
 * @param wallet - Connected wallet
 * @param tokenMint - Token mint address
 * @param recipients - Array of recipients
 * @param decimals - Token decimals
 * @param batchSize - Number of transfers per batch
 * @param delayMs - Delay between batches in milliseconds
 * @param onProgress - Callback for progress updates
 * @returns Array of all transfer results
 */
export const batchTransferTokens = async (
  connection: Connection,
  wallet: any,
  tokenMint: string,
  recipients: Recipient[],
  decimals: number,
  batchSize: number,
  delayMs: number,
  onProgress?: (completed: number, total: number) => void
): Promise<TransferResult[]> => {
  const results: TransferResult[] = [];
  const batches: Recipient[][] = [];

  // Split recipients into batches
  for (let i = 0; i < recipients.length; i += batchSize) {
    batches.push(recipients.slice(i, i + batchSize));
  }

  console.log(`📦 Processing ${recipients.length} transfers in ${batches.length} batches`);

  // Process each batch
  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    console.log(`\n🎯 Processing batch ${i + 1}/${batches.length} (${batch.length} transfers)`);

    // Process all transfers in this batch in parallel
    const batchResults = await Promise.all(
      batch.map((recipient) =>
        transferTokens(connection, wallet, tokenMint, recipient, decimals)
      )
    );

    results.push(...batchResults);

    // Update progress
    if (onProgress) {
      onProgress(results.length, recipients.length);
    }

    // Add delay between batches (except for last batch)
    if (i < batches.length - 1) {
      console.log(`⏳ Waiting ${delayMs}ms before next batch...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  // Summary
  const successful = results.filter((r) => r.success).length;
  const failed = results.filter((r) => !r.success).length;
  console.log(`\n✨ Batch transfer complete: ${successful} successful, ${failed} failed`);

  return results;
};

// ========================================
// BALANCE CHECKING
// ========================================

/**
 * Check token balance for a wallet
 * @param connection - Solana connection
 * @param walletPublicKey - Wallet public key
 * @param tokenMint - Token mint address
 * @param decimals - Token decimals
 * @returns Balance as a number (in human-readable format)
 */
export const checkTokenBalance = async (
  connection: Connection,
  walletPublicKey: PublicKey,
  tokenMint: string,
  decimals: number
): Promise<number> => {
  try {
    const mintPublicKey = new PublicKey(tokenMint);

    // Get token account
    const tokenAccount = await getOrCreateAssociatedTokenAccount(
      connection,
      { publicKey: walletPublicKey } as any,
      mintPublicKey,
      walletPublicKey
    );

    // Convert to human-readable format
    const balance = Number(tokenAccount.amount) / Math.pow(10, decimals);
    return balance;
  } catch (error) {
    console.error('Error checking balance:', error);
    return 0;
  }
};

/**
 * Check SOL balance (for transaction fees)
 */
export const checkSolBalance = async (
  connection: Connection,
  walletPublicKey: PublicKey
): Promise<number> => {
  try {
    const balance = await connection.getBalance(walletPublicKey);
    return balance / 1e9; // Convert lamports to SOL
  } catch (error) {
    console.error('Error checking SOL balance:', error);
    return 0;
  }
};

/**
 * Estimate total SOL needed for transactions
 * Each transaction costs ~0.000005 SOL on average
 */
export const estimateTransactionCost = (recipientCount: number): number => {
  return recipientCount * 0.000005;
};
