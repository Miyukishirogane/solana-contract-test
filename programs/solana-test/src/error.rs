use anchor_lang::prelude::*;

#[error_code]
pub enum ErrorCode {
    #[msg("Custom error message")]
    CustomError,
}

#[error_code]
pub enum SwapError {
    #[msg("Math operation overflow")]
    MathOverflow,
    #[msg("Slippage tolerance exceeded")]
    SlippageTooHigh,
}

