//! THE FORTRESS - PRODUCTION SMART CONTRACT
//! Fortress Bond — Fixed-Term, Fixed-Yield Architecture
//! 1. MAINNET HARDENING: Checked math and precise yield scaling for USDC/CVT.
//! 2. CVT NATIVE: Fixed APY tiers designed for long-term conviction.
//! 3. STORAGE OPTIMIZATION: Persistent storage for bond records to handle scale.

#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    Address, Env, token,
};

const SECONDS_PER_DAY: u64 = 86_400;
const BPS: i128 = 10_000;

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Admin,
    UsdcToken,
    CvtToken,
    NextId,
    Bond(u64),         // bond id → BondRecord
    UserBond(Address), // user → current bond id
}

#[contracttype]
#[derive(Clone, Debug)]
pub struct BondRecord {
    pub id:           u64,
    pub owner:        Address,
    pub principal:    i128,  // USDC deposited
    pub apy_bps:      i128,  // APY in Basis Points
    pub term_seconds: u64,
    pub issued_at:    u64,
    pub maturity_at:  u64,
    pub claimed:      bool,
}

#[contract]
pub struct Bond;

#[contractimpl]
impl Bond {
    /// Initialize with the Fortress Admin and specific token addresses.
    pub fn initialize(env: Env, admin: Address, usdc_token: Address, cvt_token: Address) {
        if env.storage().instance().has(&DataKey::Admin) { 
            panic!("FORTRESS_BOND: ALREADY_INITIALIZED"); 
        }
        env.storage().instance().set(&DataKey::Admin,     &admin);
        env.storage().instance().set(&DataKey::UsdcToken, &usdc_token);
        env.storage().instance().set(&DataKey::CvtToken,  &cvt_token);
        env.storage().instance().set(&DataKey::NextId,    &0_u64);
    }

    // --- VIEWS ---
    pub fn get_bond(env: Env, id: u64) -> Option<BondRecord> {
        env.storage().persistent().get(&DataKey::Bond(id))
    }

    pub fn get_user_bond(env: Env, user: Address) -> Option<BondRecord> {
        let id: u64 = env.storage().persistent().get(&DataKey::UserBond(user.clone()))?;
        env.storage().persistent().get(&DataKey::Bond(id))
    }

    /// Calculates the yield at maturity. Principal (USDC) * APY * (Term/Year).
    pub fn calculate_yield(env: Env, id: u64) -> i128 {
        let bond: BondRecord = env.storage().persistent().get(&DataKey::Bond(id))
            .expect("FORTRESS_BOND: NOT_FOUND");
        
        let seconds_per_year = (SECONDS_PER_DAY * 365) as i128;
        
        // Yield = (Principal * APY_BPS * Term_Seconds) / (BPS * Seconds_Per_Year)
        let numerator = bond.principal
            .checked_mul(bond.apy_bps).unwrap()
            .checked_mul(bond.term_seconds as i128).unwrap();
            
        let denominator = BPS.checked_mul(seconds_per_year).unwrap();
        
        numerator / denominator
    }

    // --- OPERATIONS ---
    pub fn purchase(env: Env, buyer: Address, principal: i128, term_days: u64) -> u64 {
        buyer.require_auth();
        
        if env.storage().persistent().has(&DataKey::UserBond(buyer.clone())) { 
            panic!("FORTRESS_BOND: ACTIVE_BOND_EXISTS"); 
        }

        let apy_bps: i128 = match term_days {
            90  => 600,   // 6.0%
            180 => 900,   // 9.0%
            365 => 1200,  // 12.0%
            _   => panic!("FORTRESS_BOND: INVALID_TERM"),
        };

        let usdc_addr: Address = env.storage().instance().get(&DataKey::UsdcToken).unwrap();
        let usdc = token::Client::new(&env, &usdc_addr);
        
        // Lockdown the USDC principal in the contract
        usdc.transfer(&buyer, &env.current_contract_address(), &principal);

        let id: u64 = env.storage().instance().get(&DataKey::NextId).unwrap_or(0);
        let now = env.ledger().timestamp();
        let term_seconds = term_days.checked_mul(SECONDS_PER_DAY).unwrap();

        let bond = BondRecord {
            id,
            owner: buyer.clone(),
            principal,
            apy_bps,
            term_seconds,
            issued_at:   now,
            maturity_at: now.checked_add(term_seconds).unwrap(),
            claimed: false,
        };

        env.storage().persistent().set(&DataKey::Bond(id), &bond);
        env.storage().persistent().set(&DataKey::UserBond(buyer.clone()), &id);
        env.storage().instance().set(&DataKey::NextId, &(id + 1));

        env.events().publish((symbol_short!("bond_buy"),), (buyer, id, principal, term_days));
        id
    }

    pub fn claim(env: Env, claimer: Address) -> (i128, i128) {
        claimer.require_auth();
        
        let id: u64 = env.storage().persistent().get(&DataKey::UserBond(claimer.clone()))
            .expect("FORTRESS_BOND: NO_ACTIVE_BOND");
            
        let mut bond: BondRecord = env.storage().persistent().get(&DataKey::Bond(id)).unwrap();

        if bond.claimed { panic!("FORTRESS_BOND: ALREADY_CLAIMED"); }
        if env.ledger().timestamp() < bond.maturity_at { 
            panic!("FORTRESS_BOND: NOT_MATURED"); 
        }

        let yield_cvt = Self::calculate_yield(env.clone(), id);

        let usdc_addr: Address = env.storage().instance().get(&DataKey::UsdcToken).unwrap();
        let cvt_addr:  Address = env.storage().instance().get(&DataKey::CvtToken).unwrap();
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();

        let usdc = token::Client::new(&env, &usdc_addr);
        let cvt = token::Client::new(&env, &cvt_addr);

        // Return the original USDC principal
        usdc.transfer(&env.current_contract_address(), &claimer, &bond.principal);
        
        // Payout the CVT yield from the treasury/admin
        // Note: Admin must have approved the contract to spend yield_cvt
        if yield_cvt > 0 {
            cvt.transfer(&admin, &claimer, &yield_cvt);
        }

        bond.claimed = true;
        env.storage().persistent().set(&DataKey::Bond(id), &bond);
        // Clear UserBond so they can purchase again
        env.storage().persistent().remove(&DataKey::UserBond(claimer.clone()));

        env.events().publish((symbol_short!("bond_clm"),), (claimer, id, bond.principal, yield_cvt));
        (bond.principal, yield_cvt)
    }
}