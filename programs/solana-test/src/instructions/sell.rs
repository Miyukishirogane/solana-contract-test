use anchor_lang::prelude::*;

/// Bán SOL lấy USDT trên devnet.
///
/// Lưu ý:
/// - Hàm này hiện chỉ log thông tin (stub), không thực hiện swap on-chain.
/// - Bạn sẽ tính toán tỷ giá SOL→USDT ở phía client rồi truyền `sol_amount`
///   và thực hiện chuyển USDT/SOL qua các giao dịch riêng (hoặc mở rộng logic sau).
#[derive(Accounts)]
pub struct SellSol<'info> {
    
    #[account(mut)]
    pub user: Signer<'info>,
    pub usdt_mint: AccountInfo<'info>,
}

pub fn handler(ctx: Context<SellSol>, sol_amount: u64) -> Result<()> {
    msg!("Sell SOL for USDT on devnet");
    msg!("User: {}", ctx.accounts.user.key());
    msg!("USDT mint: {}", ctx.accounts.usdt_mint.key());
    msg!("SOL amount (lamports/ui passed from client): {}", sol_amount);
    Ok(())
}


