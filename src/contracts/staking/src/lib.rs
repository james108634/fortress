//! THE FORTRESS - PRODUCTION SMART CONTRACT
//! Fortress Staking — Long-Term Conviction Yield Engine
//! 1. MAINNET HARDENING: Checked math with persistent storage for high-scale adoption.
//! 2. CVT NATIVE: Fixed APY tiers with conviction multipliers (1x - 3x).
//! 3. EMERGENCY PROTOCOL: Penalty-based early exit to maintain ecosystem stability.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    Address, Env, token,
};

const SECONDS_PER_DAY: u64 = 86_400;
const BASE_APY_BPS: i128   = 800; // 8% base APY in BPS
const BPS: i128            = 10_000;

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Admin,
    CvtToken,
    TotalStaked,
    Stake(Address),
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct StakeRecord {
    pub amount:       i128,
    pub staked_at:    u64,
    pub lock_seconds: u64,
    pub multiplier:   i128, // In BPS: 10000=1x, 30000=3x
}

#[contract]
pub struct Staking;

#[contractimpl]
impl Staking {
    /// Initialize the staking pool with the Fortress Admin and native CVT token address.
    pub fn initialize(env: Env, admin: Address, cvt_token: Address) {
        if env.storage().instance().has(&DataKey::Admin) { 
            panic!("FORTRESS_STAKE: ALREADY_INITIALIZED"); 
        }
        env.storage().instance().set(&DataKey::Admin,      &admin);
        env.storage().instance().set(&DataKey::CvtToken,   &cvt_token);
        env.storage().instance().set(&DataKey::TotalStaked, &0_i128);
    }

    // --- VIEWS ---

    pub fn get_stake(env: Env, staker: Address) -> Option<StakeRecord> {
        env.storage().persistent().get(&DataKey::Stake(staker))
    }

    pub fn get_total_staked(env: Env) -> i128 {
        env.storage().instance().get(&DataKey::TotalStaked).unwrap_or(0)
    }

    pub fn calculate_reward(env: Env, staker: Address) -> i128 {
        let rec: StakeRecord = match env.storage().persistent().get(&DataKey::Stake(staker)) {
            Some(r) => r,
            None    => return 0,
        };
        
        let now = env.ledger().timestamp();
        let elapsed = now.saturating_sub(rec.staked_at) as i128;
        let seconds_per_year = (SECONDS_PER_DAY * 365) as i128;

        // Reward = (Amount * Base_APY * Multiplier * Elapsed) / (BPS * BPS * Seconds_per_Year)
        let numerator = rec.amount
            .checked_mul(BASE_APY_BPS).unwrap()
            .checked_mul(rec.multiplier).unwrap()
            .checked_mul(elapsed).unwrap();
            
        let denominator = BPS.checked_mul(BPS).unwrap().checked_mul(seconds_per_year).unwrap();
        
        numerator / denominator
    }

    // --- OPERATIONS ---

    pub fn stake(env: Env, staker: Address, amount: i128, lock_days: u64) {
        staker.require_auth();
        if amount <= 0 { panic!("FORTRESS_STAKE: INVALID_AMOUNT"); }
        if env.storage().persistent().has(&DataKey::Stake(staker.clone())) { 
            panic!("FORTRESS_STAKE: ACTIVE_STAKE_EXISTS"); 
        }

        let multiplier = match lock_days {
            30  => 10_000, // 1.0x
            90  => 15_000, // 1.5x
            180 => 20_000, // 2.0x
            365 => 30_000, // 3.0x
            _   => panic!("FORTRESS_STAKE: INVALID_LOCK_PERIOD"),
        };

        let cvt_addr: Address = env.storage().instance().get(&DataKey::CvtToken).unwrap();
        token::Client::new(&env, &cvt_addr).transfer(&staker, &env.current_contract_address(), &amount);

        let record = StakeRecord {
            amount,
            staked_at:    env.ledger().timestamp(),
            lock_seconds: lock_days.checked_mul(SECONDS_PER_DAY).unwrap(),
            multiplier,
        };

        env.storage().persistent().set(&DataKey::Stake(staker.clone()), &record);

        let total: i128 = env.storage().instance().get(&DataKey::TotalStaked).unwrap_or(0);
        env.storage().instance().set(&DataKey::TotalStaked, &total.checked_add(amount).expect("OVERFLOW"));

        env.events().publish((symbol_short!("stake"),), (staker, amount, lock_days));
    }

    pub fn unstake(env: Env, staker: Address) -> (i128, i128) {
        staker.require_auth();
        let rec: StakeRecord = env.storage().persistent().get(&DataKey::Stake(staker.clone()))
            .expect("FORTRESS_STAKE: NO_ACTIVE_STAKE");

        let now = env.ledger().timestamp();
        let unlock_time = rec.staked_at.checked_add(rec.lock_seconds).unwrap();
        
        if now < unlock_time { panic!("FORTRESS_STAKE: STILL_LOCKED"); }

        let reward = Self::calculate_reward(env.clone(), staker.clone());
        let cvt_addr: Address = env.storage().instance().get(&DataKey::CvtToken).unwrap();
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();

        let cvt = token::Client::new(&env, &cvt_addr);

        // Return principal
        cvt.transfer(&env.current_contract_address(), &staker, &rec.amount);
        
        // Payout rewards from admin/treasury
        if reward > 0 {
            cvt.transfer(&admin, &staker, &reward);
        }

        env.storage().persistent().remove(&DataKey::Stake(staker.clone()));
        
        let total: i128 = env.storage().instance().get(&DataKey::TotalStaked).unwrap_or(0);
        env.storage().instance().set(&DataKey::TotalStaked, &(total - rec.amount));

        env.events().publish((symbol_short!("unstake"),), (staker, rec.amount, reward));
        (rec.amount, reward)
    }

    pub fn emergency_unstake(env: Env, staker: Address) -> i128 {
        staker.require_auth();
        let rec: StakeRecord = env.storage().persistent().get(&DataKey::Stake(staker.clone()))
            .expect("FORTRESS_STAKE: NO_ACTIVE_STAKE");

        // 10% penalty for breaking the conviction lock early
        let penalty = rec.amount.checked_div(10).unwrap();
        let returned = rec.amount.checked_sub(penalty).unwrap();

        let cvt_addr: Address = env.storage().instance().get(&DataKey::CvtToken).unwrap();
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();

        let cvt = token::Client::new(&env, &cvt_addr);
        
        // Return penalized principal
        cvt.transfer(&env.current_contract_address(), &staker, &returned);
        
        // Transfer penalty to admin/treasury (Protocol Revenue)
        if penalty > 0 {
            cvt.transfer(&env.current_contract_address(), &admin, &penalty);
        }

        env.storage().persistent().remove(&DataKey::Stake(staker.clone()));
        
        let total: i128 = env.storage().instance().get(&DataKey::TotalStaked).unwrap_or(0);
        env.storage().instance().set(&DataKey::TotalStaked, &(total - rec.amount));

        env.events().publish((symbol_short!("emrg_exit"),), (staker, returned, penalty));
        returned
    }
}