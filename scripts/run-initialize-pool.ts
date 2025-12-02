import "dotenv/config";
import * as anchor from "@coral-xyz/anchor";
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import { initializePoolOnly } from "./pool-client";

// Dùng cùng IDL như trong pool-client.ts để chắc chắn có method initializePool
// eslint-disable-next-line @typescript-eslint/no-var-requires
const idl = require("../target/idl/solana_test.json");

const RPC_URL = process.env.RPC_URL!;
const WALLET_PATH = process.env.WALLET_PATH!;
const SOLANA_ADDRESS = process.env.SOLANA_ADDRESS!;
const USDT_ADDRESS = process.env.USDT_ADDRESS!;
const MINT_A = new PublicKey(SOLANA_ADDRESS);
const MINT_B = new PublicKey(USDT_ADDRESS);

function loadKeypair(path: string): Keypair {
  const secret = require(path);
  return Keypair.fromSecretKey(Uint8Array.from(secret));
}

async function main() {
  const walletKp = loadKeypair(WALLET_PATH);
  const connection = new Connection(RPC_URL, "confirmed");
  const wallet = new anchor.Wallet(walletKp);
  const provider = new anchor.AnchorProvider(connection, wallet, {
    commitment: "confirmed",
  });
  anchor.setProvider(provider);

  // Tạo Program từ IDL, để Anchor tự lấy programId từ idl.metadata.address
  const program = new anchor.Program(idl as anchor.Idl, provider as any);

  console.log("Wallet:", wallet.publicKey.toBase58());
  const user = wallet.publicKey;

  const [poolPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("pool"), MINT_A.toBuffer(), MINT_B.toBuffer()],
    program.programId
  );
  const [vaultA] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault_a"), poolPda.toBuffer()],
    program.programId
  );
  const [vaultB] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault_b"), poolPda.toBuffer()],
    program.programId
  );

  console.log("Pool PDA:", poolPda.toBase58());
  console.log("Vault A:", vaultA.toBase58());
  console.log("Vault B:", vaultB.toBase58());

  await initializePoolOnly(program, user, poolPda, vaultA, vaultB);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});