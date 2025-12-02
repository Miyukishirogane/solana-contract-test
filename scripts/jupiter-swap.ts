import "dotenv/config";
import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  VersionedTransaction,
} from "@solana/web3.js";
import { createJupiterApiClient } from "@jup-ag/api";
import { readFileSync } from "fs";



const RPC_URL = process.env.RPC_URL;
const WALLET_PATH = process.env.WALLET_PATH ?? "/root/devnet-wallet.json";
const JUP_API_BASE ="https://quote-api.jup.ag/v6";

const INPUT_MINT =
  process.env.SOLANA_ADDRESS!; 
const OUTPUT_MINT =
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"; // USDC

const AMOUNT_SOL = Number("0.05"); 
const SLIPPAGE_BPS = Number("50"); 

const raw = readFileSync(WALLET_PATH, "utf-8");
const secret = JSON.parse(raw);
const wallet = Keypair.fromSecretKey(Uint8Array.from(secret));

async function swapWithJupiter() {
  const connection = new Connection(RPC_URL, "confirmed");
  console.log("Wallet:", wallet.publicKey.toBase58());
  console.log("RPC URL:", RPC_URL);

  const jupiterApi = createJupiterApiClient({ basePath: JUP_API_BASE });

  // Lấy quote
  const quote = await jupiterApi.quoteGet({
    inputMint: INPUT_MINT,
    outputMint: OUTPUT_MINT,
    amount: Math.round(AMOUNT_SOL * LAMPORTS_PER_SOL),
    slippageBps: SLIPPAGE_BPS,
    onlyDirectRoutes: false,
    asLegacyTransaction: false,
    platformFeeBps: 0,
  });
  console.log("Quote inAmount:", quote.inAmount, "outAmount:", quote.outAmount);

  // Tạo giao dịch swap từ Jupiter (đã được serialized base64)
  const { swapTransaction } = await jupiterApi.swapPost({
    swapRequest: {
      quoteResponse: quote,
      userPublicKey: wallet.publicKey.toBase58(),
      wrapAndUnwrapSol: true,
    },
  });

  if (!swapTransaction) {
    throw new Error("Jupiter không trả về swapTransaction");
  }

  const swapTxBuf = Buffer.from(swapTransaction, "base64");
  const transaction = VersionedTransaction.deserialize(swapTxBuf);
  transaction.sign([wallet]);

  const signature = await connection.sendRawTransaction(transaction.serialize());
  console.log("Submitted swap tx:", signature);

  const latestBlockhash = await connection.getLatestBlockhash();
  await connection.confirmTransaction({
    signature,
    ...latestBlockhash,
  });

  console.log("✅ Swap completed:", signature);
}

swapWithJupiter().catch((err) => {
  console.error("Swap failed:", err);
  process.exit(1);
});


