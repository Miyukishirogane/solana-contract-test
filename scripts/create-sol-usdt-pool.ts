import "dotenv/config";
import { Connection, Keypair, PublicKey, LAMPORTS_PER_SOL, Transaction } from "@solana/web3.js";
import {
  Liquidity,
  DEVNET_PROGRAM_ID,
  InnerTransaction,
  TxVersion,
  SPL_ACCOUNT_LAYOUT,
  SplAccount,
} from "@raydium-io/raydium-sdk";
import { readFileSync } from "fs";
import BN from "bn.js";
import { TOKEN_PROGRAM_ID } from "@solana/spl-token";



const RPC_URL = process.env.RPC_URL ?? "https://api.devnet.solana.com";
// Dùng cùng ví deploy ở /root/devnet-wallet.json
const WALLET_PATH = process.env.WALLET_PATH ?? "/root/devnet-wallet.json";
const OPENBOOK_MARKET_ID = process.env.OPENBOOK_MARKET_ID;

if (!OPENBOOK_MARKET_ID) {
  console.error("⚠️  Missing OPENBOOK_MARKET_ID env. Create/obtain an OpenBook market first.");
  process.exit(1);
}

const SOL_MINT = new PublicKey("So11111111111111111111111111111111111111112");
const USDT_DEVNET_MINT = new PublicKey("GbD2fbmdd9jbxgCp1d87mS9959jNzL8uzRJ83dsu1ULS");

const BASE_DECIMALS = 9; 
const QUOTE_DECIMALS = 6; // USDT

const BASE_DEPOSIT = new BN(1 * LAMPORTS_PER_SOL); // 1 SOL
const QUOTE_DEPOSIT = new BN(200_000_000); // 1 USDT (6 decimals)

async function main() {
  const secret = JSON.parse(readFileSync(WALLET_PATH, "utf-8"));
  const wallet = Keypair.fromSecretKey(Uint8Array.from(secret));

  const connection = new Connection(RPC_URL, "confirmed");
  console.log("Wallet:", wallet.publicKey.toBase58());

  const feeDestinationId = process.env.RAYDIUM_FEE_DESTINATION
    ? new PublicKey(process.env.RAYDIUM_FEE_DESTINATION)
    : wallet.publicKey;
  console.log("Fee destination:", feeDestinationId.toBase58());

  const poolKeys = Liquidity.getAssociatedPoolKeys({
    version: 4,
    marketVersion: 3,
    marketId: new PublicKey(OPENBOOK_MARKET_ID),
    baseMint: SOL_MINT,
    quoteMint: USDT_DEVNET_MINT,
    baseDecimals: BASE_DECIMALS,
    quoteDecimals: QUOTE_DECIMALS,
    marketProgramId: DEVNET_PROGRAM_ID.OPENBOOK_MARKET,
    programId: new PublicKey("DRaya7Kj3aMWQSy19kSjvmuwq9docCHofyP9kanQGaav"),
  });

  console.log("Creating pool with Raydium program:", poolKeys.id.toBase58());

  const ownerTokenAccounts = await getOwnerTokenAccounts(connection, wallet.publicKey);

  const { innerTransactions } = await Liquidity.makeCreatePoolV4InstructionV2Simple({
    connection,
    programId: new PublicKey("DRaya7Kj3aMWQSy19kSjvmuwq9docCHofyP9kanQGaav"),
    marketInfo: {
      marketId: new PublicKey(OPENBOOK_MARKET_ID),
      programId: DEVNET_PROGRAM_ID.OPENBOOK_MARKET,
    },
    baseMintInfo: { mint: SOL_MINT, decimals: BASE_DECIMALS },
    quoteMintInfo: { mint: USDT_DEVNET_MINT, decimals: QUOTE_DECIMALS },
    baseAmount: BASE_DEPOSIT,
    quoteAmount: QUOTE_DEPOSIT,
    startTime: new BN(Math.floor(Date.now() / 1000) + 20),
    ownerInfo: {
      feePayer: wallet.publicKey,
      wallet: wallet.publicKey,
      tokenAccounts: ownerTokenAccounts,
      useSOLBalance: true,
    },
    associatedOnly: true,
    checkCreateATAOwner: true,
    makeTxVersion: TxVersion.LEGACY,
    feeDestinationId,
  });

  // Gửi từng inner transaction
  for (const { instructions, signers } of innerTransactions as InnerTransaction[]) {
    const tx = new Transaction().add(...instructions);
    tx.feePayer = wallet.publicKey;
    tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;
    tx.sign(wallet, ...(signers ?? []));
    const sig = await connection.sendRawTransaction(tx.serialize());
    console.log("Submitted tx:", sig);
    await connection.confirmTransaction(sig, "confirmed");
  }

  console.log("✅ Pool created! Pool address:", poolKeys.id.toBase58());
  console.log(
    "Add liquidity next using Liquidity.makeAddLiquidityTransaction with the same pool keys."
  );
}

async function getOwnerTokenAccounts(connection: Connection, owner: PublicKey) {
  const resp = await connection.getTokenAccountsByOwner(owner, {
    programId: TOKEN_PROGRAM_ID,
  });

  return resp.value.map(({ pubkey, account }) => ({
    programId: account.owner,
    pubkey: new PublicKey(pubkey),
    accountInfo: SPL_ACCOUNT_LAYOUT.decode(account.data) as SplAccount,
  }));
}

main().catch((err) => {
  console.error("Create pool failed:", err);
  process.exit(1);
});


