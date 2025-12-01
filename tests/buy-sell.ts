import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { SolanaTest } from "../target/types/solana_test";

// Địa chỉ USDT mint trên devnet (ví dụ / placeholder).
// Bạn có thể thay bằng mint thật mà bạn đang dùng.
const USDT_MINT_DEVNET = new anchor.web3.PublicKey(
  "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB" // placeholder, cần thay bằng USDT devnet mint thực tế
);

// Thiết lập provider + program dùng chung cho cả 2 nhóm test
const provider = anchor.AnchorProvider.env();
anchor.setProvider(provider);
const program = anchor.workspace.solanaTest as Program<SolanaTest>;
const walletPubkey = provider.wallet.publicKey;

// Chạy initialize một lần trước khi test buy/sell
before(async () => {
  const sig = await program.methods.initialize().rpc();
  console.log("initialize tx:", sig);
});

describe.only("buy SOL", () => {
  it("calls buy_sol() with example USDT amount", async () => {
    const usdtAmount = new anchor.BN(10_000_000); // ví dụ: 10 USDT với 6 decimals

    const sig = await program.methods
      .buySol(usdtAmount)
      .accounts({
        user: walletPubkey,
        usdtMint: USDT_MINT_DEVNET,
      })
      .rpc();

    console.log("buy_sol tx:", sig);
  });
});

describe("sell SOL", () => {
  it("calls sell_sol() with example SOL amount", async () => {
    const solAmount = new anchor.BN(0.01 * anchor.web3.LAMPORTS_PER_SOL); // ví dụ: 0.01 SOL

    const sig = await program.methods
      .sellSol(solAmount)
      .accounts({
        user: walletPubkey,
        usdtMint: USDT_MINT_DEVNET,
      })
      .rpc();

    console.log("sell_sol tx:", sig);
  });
});

