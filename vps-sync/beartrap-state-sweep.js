import { BearTrapStore } from './beartrap-store.js';
import { FortressWatchdogReporter } from './watchdog-reporter.js';

function parseSweepArgs(argv = []) {
  const args = {
    stateFile: process.env.BEARTRAP_STATE_FILE || '/opt/fortress/beartrap-state.json',
    alias: '',
    enablePi: false,
    piRpcUrl: process.env.PI_NODE_RPC_URL || '',
    evmRpcUrl: process.env.EVM_RPC_URL || '',
    reportWatchdog: true
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--enable-pi') {
      args.enablePi = true;
    } else if (token === '--no-report') {
      args.reportWatchdog = false;
    } else if (token.startsWith('--alias=')) {
      args.alias = token.slice('--alias='.length).trim();
    } else if (token === '--alias' && argv[i + 1]) {
      args.alias = argv[i + 1].trim();
      i += 1;
    } else if (token.startsWith('--state-file=')) {
      args.stateFile = token.slice('--state-file='.length).trim();
    } else if (token === '--state-file' && argv[i + 1]) {
      args.stateFile = argv[i + 1].trim();
      i += 1;
    } else if (token.startsWith('--evm-rpc=')) {
      args.evmRpcUrl = token.slice('--evm-rpc='.length).trim();
    } else if (token === '--evm-rpc' && argv[i + 1]) {
      args.evmRpcUrl = argv[i + 1].trim();
      i += 1;
    } else if (token.startsWith('--pi-rpc=')) {
      args.piRpcUrl = token.slice('--pi-rpc='.length).trim();
      args.enablePi = true;
    } else if (token === '--pi-rpc' && argv[i + 1]) {
      args.piRpcUrl = argv[i + 1].trim();
      args.enablePi = true;
      i += 1;
    }
  }

  return args;
}

export async function runSavedStateSweep(options = {}) {
  const store = new BearTrapStore({
    filePath: options.stateFile || process.env.BEARTRAP_STATE_FILE || '/opt/fortress/beartrap-state.json'
  });

  const registryOptions = {
    enablePi: Boolean(options.enablePi),
    evm: options.evmRpcUrl ? { rpcUrl: options.evmRpcUrl } : undefined,
    pi: options.piRpcUrl ? { rpcUrl: options.piRpcUrl } : undefined
  };

  const { registry, snapshot } = store.loadRegistry(registryOptions);
  const allAccounts = registry.listAccounts();
  const filteredAccounts = options.alias
    ? allAccounts.filter((acct) => acct.alias === String(options.alias).trim())
    : allAccounts;

  const reporter = new FortressWatchdogReporter({
    defaultApp: 'beartrap',
    defaultChain: 'stellar-mainnet',
    defaultAsset: 'CVT',
    defaultQuoteAsset: 'USDC',
    satelliteRegion: options.satelliteRegion || 'global'
  });

  const results = [];
  let errorCount = 0;

  for (const acct of filteredAccounts) {
    try {
      const bal = await registry.getAccountBalance(acct.alias);
      results.push({
        ok: true,
        ...bal
      });
    } catch (err) {
      errorCount += 1;
      results.push({
        ok: false,
        alias: acct.alias,
        chain: acct.chain,
        address: acct.address,
        role: acct.role,
        error: err && err.message ? err.message : String(err)
      });
    }
  }

  const summary = {
    ok: errorCount === 0,
    stateFile: store.filePath,
    snapshotUpdatedAt: snapshot.updatedAt,
    sweptAt: new Date().toISOString(),
    totalAccounts: filteredAccounts.length,
    succeeded: results.filter((r) => r.ok).length,
    failed: errorCount,
    satellitesConfigured: registry.listSatellites().length,
    results
  };

  if (options.reportWatchdog !== false) {
    await reporter.sendReport({
      event_code: errorCount === 0 ? 'BEARTRAP_STATE_SWEEP_OK' : 'BEARTRAP_STATE_SWEEP_WARN',
      status: errorCount === 0 ? 'healthy' : 'defense',
      severity: errorCount === 0 ? 'info' : 'high',
      asset: 'CVT',
      quote_asset: 'USDC',
      source: { app: 'beartrap', chain: 'multi-chain' },
      metadata: {
        stateFile: store.filePath,
        totalAccounts: summary.totalAccounts,
        succeeded: summary.succeeded,
        failed: summary.failed,
        balances: results.map((item) => ({
          alias: item.alias,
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
  const args = parseSweepArgs(process.argv.slice(2));
  runSavedStateSweep(args)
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

export default runSavedStateSweep;
