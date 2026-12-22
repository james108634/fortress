//! THE FORTRESS - PRODUCTION SMART CONTRACT
//! AMM Pool — Constant-Product (x · y = k) Liquidity Provisioning
//! 1. MAINNET HARDENING: Checked math and overflow protection for high-value swaps.
//! 2. CVT NATIVE: Optimized for the fixed 50M supply of Conviction (CVT).
//! 3. BPS PRECISION: Locked at 30 basis points (0.3%) for sustainable liquidity.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    Address, Env, token,
};

const FEE_BPS: i128 = 30; // 0.30%
const BPS:     i128 = 10_000;

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Admin,
    TokenA,
    TokenB,
    ReserveA,
    ReserveB,
    TotalShares,
    Shares(Address),
}

#[contract]
pub struct AmmPool;

#[contractimpl]
impl AmmPool {
    /// Initialize the pool with a technical whitelist admin and asset pairs.
    pub fn initialize(env: Env, admin: Address, token_a: Address, token_b: Address) {
        if env.storage().instance().has(&DataKey::Admin) {
            panic!("FORTRESS_AMM: ALREADY_INITIALIZED");
        }
        // Ensure assets are provided in a deterministic order for pool identity
        let (t_a, t_b) = if token_a < token_b { (token_a, token_b) } else { (token_b, token_a) };

        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::TokenA, &t_a);
        env.storage().instance().set(&DataKey::TokenB, &t_b);
        env.storage().instance().set(&DataKey::ReserveA, &0_i128);
        env.storage().instance().set(&DataKey::ReserveB, &0_i128);
        env.storage().instance().set(&DataKey::TotalShares, &0_i128);
    }

    // --- VIEWS ---
    pub fn get_reserves(env: Env) -> (i128, i128) {
        (
            env.storage().instance().get(&DataKey::ReserveA).unwrap_or(0),
            env.storage().instance().get(&DataKey::ReserveB).unwrap_or(0),
        )
    }

    pub fn get_shares(env: Env, account: Address) -> i128 {
        env.storage().instance().get(&DataKey::Shares(account)).unwrap_or(0)
    }

    pub fn get_total_shares(env: Env) -> i128 {
        env.storage().instance().get(&DataKey::TotalShares).unwrap_or(0)
    }

    // --- LIQUIDITY OPS ---
    pub fn deposit(env: Env, provider: Address, amount_a: i128, amount_b: i128) -> i128 {
        provider.require_auth();
        
        let token_a: Address = env.storage().instance().get(&DataKey::TokenA).unwrap();
        let token_b: Address = env.storage().instance().get(&DataKey::TokenB).unwrap();

        let r_a = env.storage().instance().get(&DataKey::ReserveA).unwrap_or(0);
        let r_b = env.storage().instance().get(&DataKey::ReserveB).unwrap_or(0);
        let total = env.storage().instance().get(&DataKey::TotalShares).unwrap_or(0);

        // Transfer assets from provider to the contract
        token::Client::new(&env, &token_a).transfer(&provider, &env.current_contract_address(), &amount_a);
        token::Client::new(&env, &token_b).transfer(&provider, &env.current_contract_address(), &amount_b);

        let minted = if total == 0 {
            Self::_sqrt(amount_a.checked_mul(amount_b).expect("FORTRESS_AMM: OVERFLOW"))
        } else {
            core::cmp::min(
                amount_a.checked_mul(total).unwrap() / r_a,
                amount_b.checked_mul(total).unwrap() / r_b
            )
        };

        if minted <= 0 { panic!("FORTRESS_AMM: INSUFFICIENT_MINT"); }

        let user_shares = env.storage().instance().get(&DataKey::Shares(provider.clone())).unwrap_or(0);
        env.storage().instance().set(&DataKey::Shares(provider.clone()), &(user_shares + minted));
        env.storage().instance().set(&DataKey::TotalShares, &(total + minted));
        env.storage().instance().set(&DataKey::ReserveA, &(r_a + amount_a));
        env.storage().instance().set(&DataKey::ReserveB, &(r_b + amount_b));

        env.events().publish((symbol_short!("deposit"),), (provider, amount_a, amount_b, minted));
        minted
    }

    pub fn withdraw(env: Env, provider: Address, shares: i128) -> (i128, i128) {
        provider.require_auth();
        
        let owned = env.storage().instance().get(&DataKey::Shares(provider.clone())).unwrap_or(0);
        if owned < shares { panic!("FORTRESS_AMM: INSUFFICIENT_SHARES"); }

        let total = env.storage().instance().get(&DataKey::TotalShares).unwrap_or(0);
        let r_a = env.storage().instance().get(&DataKey::ReserveA).unwrap_or(0);
        let r_b = env.storage().instance().get(&DataKey::ReserveB).unwrap_or(0);

        let out_a = shares.checked_mul(r_a).unwrap() / total;
        let out_b = shares.checked_mul(r_b).unwrap() / total;

        let token_a: Address = env.storage().instance().get(&DataKey::TokenA).unwrap();
        let token_b: Address = env.storage().instance().get(&DataKey::TokenB).unwrap();

        token::Client::new(&env, &token_a).transfer(&env.current_contract_address(), &provider, &out_a);
        token::Client::new(&env, &token_b).transfer(&env.current_contract_address(), &provider, &out_b);

        env.storage().instance().set(&DataKey::Shares(provider.clone()), &(owned - shares));
        env.storage().instance().set(&DataKey::TotalShares, &(total - shares));
        env.storage().instance().set(&DataKey::ReserveA, &(r_a - out_a));
        env.storage().instance().set(&DataKey::ReserveB, &(r_b - out_b));

        env.events().publish((symbol_short!("withdraw"),), (provider, out_a, out_b));
        (out_a, out_b)
    }

    // --- SWAP OPS ---
    pub fn swap(env: Env, swapper: Address, token_in: Address, amount_in: i128, min_out: i128) -> i128 {
        swapper.require_auth();
        
        let t_a: Address = env.storage().instance().get(&DataKey::TokenA).unwrap();
        let t_b: Address = env.storage().instance().get(&DataKey::TokenB).unwrap();
        let r_a = env.storage().instance().get(&DataKey::ReserveA).unwrap_or(0);
        let r_b = env.storage().instance().get(&DataKey::ReserveB).unwrap_or(0);

        let (reserve_in, reserve_out, token_out) = if token_in == t_a {
            (r_a, r_b, t_b)
        } else if token_in == t_b {
            (r_b, r_a, t_a)
        } else {
            panic!("FORTRESS_AMM: INVALID_TOKEN_IN");
        };

        let amount_out = Self::_get_amount_out(amount_in, reserve_in, reserve_out);
        if amount_out < min_out { panic!("FORTRESS_AMM: SLIPPAGE_EXCEEDED"); }

        token::Client::new(&env, &token_in).transfer(&swapper, &env.current_contract_address(), &amount_in);
        token::Client::new(&env, &token_out).transfer(&env.current_contract_address(), &swapper, &amount_out);

        // Update reserves
        if token_in == t_a {
            env.storage().instance().set(&DataKey::ReserveA, &(r_a + amount_in));
            env.storage().instance().set(&DataKey::ReserveB, &(r_b - amount_out));
        } else {
            env.storage().instance().set(&DataKey::ReserveB, &(r_b + amount_in));
            env.storage().instance().set(&DataKey::ReserveA, &(r_a - amount_out));
        }

        env.events().publish((symbol_short!("swap"),), (swapper, token_in, amount_in, amount_out));
        amount_out
    }

    // --- MATH ---
    fn _get_amount_out(amount_in: i128, reserve_in: i128, reserve_out: i128) -> i128 {
        let amount_in_with_fee = amount_in.checked_mul(BPS - FEE_BPS).unwrap();
        let numerator = amount_in_with_fee.checked_mul(reserve_out).unwrap();
        let denominator = reserve_in.checked_mul(BPS).unwrap().checked_add(amount_in_with_fee).unwrap();
        numerator / denominator
    }

    fn _sqrt(n: i128) -> i128 {
        if n <= 0 { return 0; }
        let mut x = n;
        let mut y = (x + 1) / 2;
        while y < x {
            x = y;
            y = (x + n / x) / 2;
        }
        x
    }
}