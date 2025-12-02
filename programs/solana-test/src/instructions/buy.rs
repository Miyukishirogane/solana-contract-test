use anchor_lang::prelude::*;

#[derive(Accounts)]
pub struct BuySol<'info> {
    #[account(mut)]
    pub user: Signer<'info>,
    /// CHECK: only used for logging, no additional checks
    pub usdt_mint: AccountInfo<'info>,
}

pub fn handler(ctx: Context<BuySol>, usdt_amount: u64) -> Result<()> {
    msg!("Buy SOL with USDT on devnet");
    msg!("User: {}", ctx.accounts.user.key());
    msg!("USDT mint: {}", ctx.accounts.usdt_mint.key());
    msg!("USDT amount (ui): {}", usdt_amount);
    Ok(())
}


