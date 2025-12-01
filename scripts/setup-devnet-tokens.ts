import "dotenv/config";
import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import {
  NATIVE_MINT,
  getAssociatedTokenAddressSync,
  createAssociatedTokenAccountInstruction,
  createSyncNativeInstruction,
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
} from "@solana/spl-token";
import { readFileSync } from "fs";

const RPC_URL = "https://api.devnet.solana.com";
// Dùng ví deploy ở /root/devnet-wallet.json
const WALLET_PATH = "/root/devnet-wallet.json";
const WSOL_AMOUNT = Number(1); 
const USDT_DECIMALS = 6;
const USDT_MINT_AMOUNT = Number(100_000); // units before decimals

async function main() {
  const secret = JSON.parse(readFileSync(WALLET_PATH, "utf-8"));
  const wallet = Keypair.fromSecretKey(Uint8Array.from(secret));

  const connection = new Connection(RPC_URL, "confirmed");
  console.log("Wallet:", wallet.publicKey.toBase58());

  await ensureWrappedSol(connection, wallet, WSOL_AMOUNT);
  const usdtMint = await createMockUsdt(connection, wallet);

  console.log("Mock USDT mint:", usdtMint.toBase58());
  console.log("✅ Devnet token setup complete");
}

async function ensureWrappedSol(connection: Connection, wallet: Keypair, amountSol: number) {
  if (amountSol <= 0) return;

  const wsolAta = getAssociatedTokenAddressSync(NATIVE_MINT, wallet.publicKey);
  const instructions = [];

  const info = await connection.getAccountInfo(wsolAta);
  if (!info) {
    instructions.push(
      createAssociatedTokenAccountInstruction(
        wallet.publicKey,
        wsolAta,
        wallet.publicKey,
        NATIVE_MINT
      )
    );
  }

  instructions.push(
    SystemProgram.transfer({
      fromPubkey: wallet.publicKey,
      toPubkey: wsolAta,
      lamports: amountSol * LAMPORTS_PER_SOL,
    })
  );
  instructions.push(createSyncNativeInstruction(wsolAta));

  const tx = new Transaction().add(...instructions);
  tx.feePayer = wallet.publicKey;
  tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;
  tx.sign(wallet);
  const sig = await connection.sendRawTransaction(tx.serialize());
  await connection.confirmTransaction(sig, "confirmed");
  console.log(`Wrapped ${amountSol} SOL into WSOL ATA ${wsolAta.toBase58()}`);
}

async function createMockUsdt(connection: Connection, wallet: Keypair) {
  
  const mint = await createMint(
    connection,
    wallet,
    wallet.publicKey,
    wallet.publicKey,
    USDT_DECIMALS
  );
  const ata = await getOrCreateAssociatedTokenAccount(connection, wallet, mint, wallet.publicKey);
  const amount = USDT_MINT_AMOUNT * 10 ** USDT_DECIMALS;
  await mintTo(connection, wallet, mint, ata.address, wallet.publicKey, amount);
  console.log(
    `Minted ${USDT_MINT_AMOUNT} mock USDT (decimals ${USDT_DECIMALS}) to ${ata.address.toBase58()}`
  );
  return mint;
}

main().catch((err) => {
  console.error("Setup failed:", err);
  process.exit(1);
});

