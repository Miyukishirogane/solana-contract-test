pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

use anchor_lang::prelude::*;

pub use constants::*;
pub use instructions::*;
pub use state::*;

declare_id!("EqATcMuVC6ooVFvbCsMRvCqSXq8EGDhbMw5Jtdh6rsa3");

#[program]
pub mod solana_test {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        initialize::handler(ctx)
    }

    
    pub fn buy_sol(ctx: Context<BuySol>, usdt_amount: u64) -> Result<()> {
        buy::handler(ctx, usdt_amount)
    }

    pub fn sell_sol(ctx: Context<SellSol>, sol_amount: u64) -> Result<()> {
        sell::handler(ctx, sol_amount)
    }
}
