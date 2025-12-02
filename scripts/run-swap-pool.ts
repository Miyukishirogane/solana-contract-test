import "dotenv/config";
import * as anchor from "@coral-xyz/anchor";
import {
  Connection,
  Keypair,
  PublicKey,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import {
  TOKEN_PROGRAM_ID,
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
} from "@solana/spl-token";
import { swapOnly } from "./pool-client";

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

  const program = new anchor.Program(idl as anchor.Idl, provider as any);
  const user = wallet.publicKey;
  console.log("Wallet:", user.toBase58());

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


  const ataA = await getAssociatedTokenAddress(MINT_A, user);
  const ataB = await getAssociatedTokenAddress(MINT_B, user);

  const ixs: anchor.web3.TransactionInstruction[] = [];
  const infoAtaA = await connection.getAccountInfo(ataA);
  if (!infoAtaA) {
    ixs.push(
      createAssociatedTokenAccountInstruction(
        user,
        ataA,
        user,
        MINT_A,
        TOKEN_PROGRAM_ID
      )
    );
  }
  const infoAtaB = await connection.getAccountInfo(ataB);
  if (!infoAtaB) {
    ixs.push(
      createAssociatedTokenAccountInstruction(
        user,
        ataB,
        user,
        MINT_B,
        TOKEN_PROGRAM_ID
      )
    );
  }
  if (ixs.length > 0) {
    const tx = new anchor.web3.Transaction().add(...ixs);
    tx.feePayer = user;
    tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;
    tx.sign(walletKp);
    const sig = await connection.sendRawTransaction(tx.serialize());
    await connection.confirmTransaction(sig, "confirmed");
    console.log("Created ATAs tx:", sig);
  }


  const amountIn = new anchor.BN(10 * 10 ** 6);
  const minOut = new anchor.BN(0.01 * LAMPORTS_PER_SOL); 

  await swapOnly(
    program,
    user,
    poolPda,
    ataA,
    ataB,
    vaultA,
    vaultB,
    amountIn,
    minOut,
    false
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});


