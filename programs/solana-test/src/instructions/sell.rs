use anchor_lang::prelude::*;


#[derive(Accounts)]
pub struct SellSol<'info> {
    #[account(mut)]
    pub user: Signer<'info>,
    /// CHECK: only used for logging, no additional checks
    pub usdt_mint: AccountInfo<'info>,
}

pub fn handler(ctx: Context<SellSol>, sol_amount: u64) -> Result<()> {
    msg!("Sell SOL for USDT on devnet");
    msg!("User: {}", ctx.accounts.user.key());
    msg!("USDT mint: {}", ctx.accounts.usdt_mint.key());
    msg!("SOL amount (lamports/ui passed from client): {}", sol_amount);
    Ok(())
}


