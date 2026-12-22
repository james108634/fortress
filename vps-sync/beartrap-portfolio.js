import { BearTrapWallet } from './beartrap-wallet.js';
import { FortressWatchdogReporter } from './watchdog-reporter.js';

const DEFAULT_TARGETS = [
  {
    chain: 'ethereum-mainnet',
    address: '0x0000000000000000000000000000000000000000',
    label: 'eth-zero-sink'
  },
  {
    chain: 'bitcoin-mainnet',
    address: 'bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq',
    label: 'btc-bech32-check'
  }
];

function parseCliConfig(argv = []) {
  const config = {
    targetsFile: '',
    enablePi: false,
    piRpcUrl: process.env.PI_NODE_RPC_URL || '',
    evmRpcUrl: process.env.EVM_RPC_URL || '',
    reportWatchdog: true,
    json: false
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--enable-pi') {
      config.enablePi = true;
    } else if (arg === '--no-report') {
      config.reportWatchdog = false;
    } else if (arg === '--json') {
      config.json = true;
    } else if (arg.startsWith('--targets=')) {
      config.targetsFile = arg.slice('--targets='.length).trim();
    } else if (arg === '--targets' && argv[i + 1]) {
      config.targetsFile = argv[i + 1].trim();
      i += 1;
    } else if (arg.startsWith('--evm-rpc=')) {
      config.evmRpcUrl = arg.slice('--evm-rpc='.length).trim();
    } else if (arg === '--evm-rpc' && argv[i + 1]) {
      config.evmRpcUrl = argv[i + 1].trim();
      i += 1;
    } else if (arg.startsWith('--pi-rpc=')) {
      config.piRpcUrl = arg.slice('--pi-rpc='.length).trim();
      config.enablePi = true;
    } else if (arg === '--pi-rpc' && argv[i + 1]) {
      config.piRpcUrl = argv[i + 1].trim();
      config.enablePi = true;
      i += 1;
    }
  }

  return config;
}

async function loadTargets(targetsFile) {
  if (!targetsFile) {
    return DEFAULT_TARGETS;
  }
  const fs = await import('fs');
  const raw = fs.readFileSync(targetsFile, 'utf8');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error('Targets JSON file must contain an array of { chain, address, label? } objects');
  }
  return parsed;
}

export async function runPortfolioSweep(customTargets = null, options = {}) {
  const walletConfig = {
    walletName: 'beartrap',
    satelliteRole: 'portfolio-sweep',
    enablePi: Boolean(options.enablePi)
  };

  if (options.evmRpcUrl) {
    walletConfig.evm = { rpcUrl: options.evmRpcUrl };
  }
  if (options.piRpcUrl) {
    walletConfig.pi = { rpcUrl: options.piRpcUrl };
  }

  const wallet = new BearTrapWallet(walletConfig);
  const reporter = new FortressWatchdogReporter({
    defaultApp: 'beartrap',
    defaultChain: 'stellar-mainnet',
    defaultAsset: 'CVT',
    defaultQuoteAsset: 'USDC',
    satelliteRegion: options.satelliteRegion || 'global'
  });

  const targets = Array.isArray(customTargets) ? customTargets : DEFAULT_TARGETS;
  const entries = [];
  let errorCount = 0;

  for (const target of targets) {
    const chain = String(target.chain || '').trim();
    const address = String(target.address || '').trim();
    const label = target.label ? String(target.label).trim() : null;

    try {
      const valid = wallet.validateAddress(chain, address);
      if (!valid) {
        errorCount += 1;
        entries.push({
          ok: false,
          valid: false,
          chain,
          address,
          label,
          error: `Invalid address for chain "${chain}"`
        });
        continue;
      }

      const balanceData = await wallet.getBalance(chain, address);
      entries.push({
        ok: true,
        valid: true,
        label,
        ...balanceData
      });
    } catch (err) {
      errorCount += 1;
      entries.push({
        ok: false,
        chain,
        address,
        label,
        error: err && err.message ? err.message : String(err)
      });
    }
  }

  const summary = {
    ok: errorCount === 0,
    checkedAt: new Date().toISOString(),
    totalTargets: targets.length,
    succeeded: entries.filter((e) => e.ok).length,
    failed: errorCount,
    entries
  };

  if (options.reportWatchdog !== false) {
    await reporter.sendReport({
      event_code: errorCount === 0 ? 'BEARTRAP_PORTFOLIO_SWEEP_OK' : 'BEARTRAP_PORTFOLIO_SWEEP_WARN',
      status: errorCount === 0 ? 'healthy' : 'defense',
      severity: errorCount === 0 ? 'info' : 'high',
      asset: 'CVT',
      quote_asset: 'USDC',
      source: { app: 'beartrap', chain: 'multi-chain' },
      metadata: {
        totalTargets: summary.totalTargets,
        succeeded: summary.succeeded,
        failed: summary.failed,
        balances: entries.map((item) => ({
          chain: item.chain,
          asset: item.asset || null,
          balance: item.balance || null,
          ok: item.ok
        }))
      }
    });
  }

  return summary;
}

const isDirectExecution =
  process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href;

if (isDirectExecution) {
  const cliConfig = parseCliConfig(process.argv.slice(2));
  loadTargets(cliConfig.targetsFile)
    .then((targets) => runPortfolioSweep(targets, cliConfig))
    .then((summary) => {
      console.log(JSON.stringify(summary, null, 2));
      if (!summary.ok) {
        process.exitCode = 1;
      }
    })
    .catch((err) => {
      console.error(
        JSON.stringify(
          {
            ok: false,
            error: err && err.message ? err.message : String(err)
          },
          null,
          2
        )
      );
      process.exitCode = 1;
    });
}

export default runPortfolioSweep;
