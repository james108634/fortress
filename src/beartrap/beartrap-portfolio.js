import { BearTrapWallet } from './beartrap-wallet.js';

export class BearTrapPortfolio {
  constructor(options = {}) {
    this.wallet = options.wallet || new BearTrapWallet({ enablePi: false });
  }

  async refresh(targets) {
    if (!Array.isArray(targets)) {
      throw new Error('BearTrap portfolio refresh requires an explicit address list.');
    }

    const entries = await Promise.all(targets.map(async (target) => {
      const chain = String(target?.chain || '').trim();
      const address = String(target?.address || '').trim();
      const label = typeof target?.label === 'string' ? target.label.trim() : null;

      try {
        if (!chain || !address || !this.wallet.validateAddress(chain, address)) {
          throw new Error(`Invalid BearTrap address for chain "${chain || 'unknown'}".`);
        }
        return { ok: true, valid: true, label, ...await this.wallet.getBalance(chain, address) };
      } catch (error) {
        return {
          ok: false,
          valid: false,
          chain,
          address,
          label,
          error: error.message || 'BearTrap balance lookup failed.'
        };
      }
    }));

    const failed = entries.filter((entry) => !entry.ok).length;
    return {
      ok: failed === 0,
      checkedAt: new Date().toISOString(),
      totalTargets: entries.length,
      succeeded: entries.length - failed,
      failed,
      entries
    };
  }
}

export async function runPortfolioSweep(targets, options = {}) {
  const portfolio = new BearTrapPortfolio(options);
  return portfolio.refresh(targets);
}

export default BearTrapPortfolio;
