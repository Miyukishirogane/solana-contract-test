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

    pub fn initialize_pool(ctx: Context<InitializePool>) -> Result<()> {
        pool::initialize_pool_handler(ctx)
    }

    pub fn add_liquidity(
        ctx: Context<AddLiquidity>,
        amount_a: u64,
        amount_b: u64,
    ) -> Result<()> {
        pool::add_liquidity_handler(ctx, amount_a, amount_b)
    }

    pub fn swap(
        ctx: Context<Swap>,
        amount_in: u64,
        minimum_amount_out: u64,
        a_to_b: bool,
    ) -> Result<()> {
        pool::swap_handler(ctx, amount_in, minimum_amount_out, a_to_b)
    }
}

