// scripts/pool-client.ts
import "dotenv/config";
import * as anchor from "@coral-xyz/anchor";
import {
  Keypair,
  PublicKey,
  SystemProgram,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import {
  TOKEN_PROGRAM_ID,
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
} from "@solana/spl-token";

const idl = require("../target/idl/solana_test.json");


const PROGRAM_ID = new PublicKey("EqATcMuVC6ooVFvbCsMRvCqSXq8EGDhbMw5Jtdh6rsa3");
const RPC_URL = process.env.RPC_URL;
const WALLET_PATH = process.env.WALLET_PATH;
const SOLANA_ADDRESS = process.env.SOLANA_ADDRESS;
const USDT_ADDRESS = process.env.USDT_ADDRESS;
const MINT_A = new PublicKey(SOLANA_ADDRESS); 
const MINT_B = new PublicKey(USDT_ADDRESS); 


function loadKeypair(path: string): Keypair {

  const secret = require(path);
  return Keypair.fromSecretKey(Uint8Array.from(secret));
}

// Derive PDAs for pool & vaults
function derivePoolPdas(): {
  poolPda: PublicKey;
  vaultA: PublicKey;
  vaultB: PublicKey;
} {
  const [poolPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("pool"), MINT_A.toBuffer(), MINT_B.toBuffer()],
    PROGRAM_ID
  );
  const [vaultA] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault_a"), poolPda.toBuffer()],
    PROGRAM_ID
  );
  const [vaultB] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault_b"), poolPda.toBuffer()],
    PROGRAM_ID
  );

  return { poolPda, vaultA, vaultB };
}

// 1) Initialize pool
export async function initializePoolOnly(
  program: anchor.Program,
  user: PublicKey,
  poolPda: PublicKey,
  vaultA: PublicKey,
  vaultB: PublicKey
) {
  try {
    const sig = await program.methods
      .initializePool()
      .accounts({
        authority: user,
        pool: poolPda,
        mintA: MINT_A,
        mintB: MINT_B,
        vaultA,
        vaultB,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .rpc();
    console.log("initialize_pool tx:", sig);
  } catch (e) {
    console.log("initialize_pool:", (e as Error).message);
  }
}


export async function addLiquidityOnly(
  program: anchor.Program,
  user: PublicKey,
  poolPda: PublicKey,
  ataA: PublicKey,
  ataB: PublicKey,
  vaultA: PublicKey,
  vaultB: PublicKey,
  amountA: anchor.BN,
  amountB: anchor.BN
) {
  const sig = await program.methods
    .addLiquidity(amountA, amountB)
    .accounts({
      user,
      pool: poolPda,
      userTokenA: ataA,
      userTokenB: ataB,
      vaultA,
      vaultB,
      tokenProgram: TOKEN_PROGRAM_ID,
    })
    .rpc();
  console.log("add_liquidity tx:", sig);
}

// 3) Swap
export async function swapOnly(
  program: anchor.Program,
  user: PublicKey,
  poolPda: PublicKey,
  ataA: PublicKey,
  ataB: PublicKey,
  vaultA: PublicKey,
  vaultB: PublicKey,
  amountIn: anchor.BN,
  minOut: anchor.BN,
  aToB: boolean
) {
  const sig = await program.methods
    .swap(amountIn, minOut, aToB)
    .accounts({
      user,
      pool: poolPda,
      userTokenA: ataA,
      userTokenB: ataB,
      vaultA,
      vaultB,
      tokenProgram: TOKEN_PROGRAM_ID,
    })
    .rpc();
  console.log("swap tx:", sig);
}




