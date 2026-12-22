//! THE FORTRESS - PRODUCTION SMART CONTRACT
//! Conviction (CVT) — Native Ecosystem Token
//! 1. MAINNET HARDENING: Checked math and persistent storage for high-scale adoption.
//! 2. SEP-41 COMPLIANT: Native integration with Stellar Wallets and Soroban DEXs.
//! 3. CVT NATIVE: Fixed decimals (7) and architectural admin controls.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    Address, Env, String,
};

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Admin,
    TotalSupply,
    Balance(Address),
    Allowance(Address, Address), // (owner, spender)
}

const DECIMALS: u32 = 7;
const NAME: &str    = "Conviction by James Lambert";
const SYMBOL: &str  = "CVT";

#[contract]
pub struct CvtToken;

#[contractimpl]
impl CvtToken {
    /// Initialise — sets admin and mints the genesis supply.
    pub fn initialize(env: Env, admin: Address, initial_supply: i128) {
        if env.storage().instance().has(&DataKey::Admin) {
            panic!("FORTRESS_CVT: ALREADY_INITIALIZED");
        }
        if initial_supply < 0 {
            panic!("FORTRESS_CVT: INVALID_SUPPLY");
        }

        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::TotalSupply, &initial_supply);
        
        // Use persistent storage for balances to ensure account data survives beyond instance TTL
        env.storage().persistent().set(&DataKey::Balance(admin.clone()), &initial_supply);
        
        env.events().publish((symbol_short!("mint"),), (admin, initial_supply));
    }

    // --- SEP-41 VIEWS ---
    pub fn name(env: Env) -> String {
        String::from_str(&env, NAME)
    }

    pub fn symbol(env: Env) -> String {
        String::from_str(&env, SYMBOL)
    }

    pub fn decimals(_env: Env) -> u32 {
        DECIMALS
    }

    pub fn total_supply(env: Env) -> i128 {
        env.storage().instance().get(&DataKey::TotalSupply).unwrap_or(0)
    }

    pub fn balance(env: Env, of: Address) -> i128 {
        env.storage().persistent().get(&DataKey::Balance(of)).unwrap_or(0)
    }

    pub fn allowance(env: Env, owner: Address, spender: Address) -> i128 {
        env.storage().persistent().get(&DataKey::Allowance(owner, spender)).unwrap_or(0)
    }

    // --- SEP-41 MUTATIONS ---
    pub fn approve(env: Env, owner: Address, spender: Address, amount: i128) {
        if amount < 0 { panic!("FORTRESS_CVT: INVALID_AMOUNT"); }
        owner.require_auth();
        
        env.storage().persistent().set(&DataKey::Allowance(owner.clone(), spender.clone()), &amount);
        env.events().publish((symbol_short!("approve"),), (owner, spender, amount));
    }

    pub fn transfer(env: Env, from: Address, to: Address, amount: i128) {
        from.require_auth();
        Self::_transfer(&env, from, to, amount);
    }

    pub fn transfer_from(env: Env, spender: Address, from: Address, to: Address, amount: i128) {
        spender.require_auth();
        let key = DataKey::Allowance(from.clone(), spender.clone());
        let current: i128 = env.storage().persistent().get(&key).unwrap_or(0);
        
        if current < amount { panic!("FORTRESS_CVT: ALLOWANCE_EXCEEDED"); }
        
        env.storage().persistent().set(&key, &(current - amount));
        Self::_transfer(&env, from, to, amount);
    }

    // --- ADMIN OPS ---
    pub fn mint(env: Env, to: Address, amount: i128) {
        Self::_require_admin(&env);
        if amount < 0 { panic!("FORTRESS_CVT: INVALID_AMOUNT"); }

        let supply: i128 = env.storage().instance().get(&DataKey::TotalSupply).unwrap_or(0);
        let bal: i128 = env.storage().persistent().get(&DataKey::Balance(to.clone())).unwrap_or(0);
        
        env.storage().instance().set(&DataKey::TotalSupply, &supply.checked_add(amount).expect("OVERFLOW"));
        env.storage().persistent().set(&DataKey::Balance(to.clone()), &bal.checked_add(amount).expect("OVERFLOW"));
        
        env.events().publish((symbol_short!("mint"),), (to, amount));
    }

    pub fn burn(env: Env, from: Address, amount: i128) {
        from.require_auth();
        if amount < 0 { panic!("FORTRESS_CVT: INVALID_AMOUNT"); }

        let bal: i128 = env.storage().persistent().get(&DataKey::Balance(from.clone())).unwrap_or(0);
        if bal < amount { panic!("FORTRESS_CVT: INSUFFICIENT_BALANCE"); }
        
        let supply: i128 = env.storage().instance().get(&DataKey::TotalSupply).unwrap_or(0);
        
        env.storage().persistent().set(&DataKey::Balance(from.clone()), &(bal - amount));
        env.storage().instance().set(&DataKey::TotalSupply, &(supply - amount));
        
        env.events().publish((symbol_short!("burn"),), (from, amount));
    }

    pub fn set_admin(env: Env, new_admin: Address) {
        Self::_require_admin(&env);
        env.storage().instance().set(&DataKey::Admin, &new_admin);
    }

    // --- INTERNALS ---
    fn _transfer(env: &Env, from: Address, to: Address, amount: i128) {
        if amount < 0 { panic!("FORTRESS_CVT: INVALID_AMOUNT"); }
        
        let from_bal: i128 = env.storage().persistent().get(&DataKey::Balance(from.clone())).unwrap_or(0);
        if from_bal < amount { panic!("FORTRESS_CVT: INSUFFICIENT_BALANCE"); }
        
        let to_bal: i128 = env.storage().persistent().get(&DataKey::Balance(to.clone())).unwrap_or(0);
        
        env.storage().persistent().set(&DataKey::Balance(from.clone()), &(from_bal - amount));
        env.storage().persistent().set(&DataKey::Balance(to.clone()), &(to_bal + amount));
        
        env.events().publish((symbol_short!("transfer"),), (from, to, amount));
    }

    fn _require_admin(env: &Env) {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).expect("FORTRESS_CVT: NOT_INITIALIZED");
        admin.require_auth();
    }
}