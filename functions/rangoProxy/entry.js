import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const RANGO_KEY = "c6381a79-2817-4602-83bf-6a641a409e32";
const BASE = "https://api.rango.exchange/basic";

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { action, payload } = body;

    // action: "meta" | "quote" | "swap" | "status"
    let url, options;

    if (action === "meta") {
      url = `${BASE}/meta?apiKey=${RANGO_KEY}`;
      options = { method: "GET", headers: { accept: "application/json" } };

    } else if (action === "quote") {
      // payload: { from: {blockchain, symbol, address}, to: {blockchain, symbol, address}, amount }
      const params = new URLSearchParams({
        apiKey: RANGO_KEY,
        fromBlockchain: payload.from.blockchain,
        fromTokenAddress: payload.from.address ?? "",
        fromSymbol: payload.from.symbol,
        toBlockchain: payload.to.blockchain,
        toTokenAddress: payload.to.address ?? "",
        toSymbol: payload.to.symbol,
        amount: payload.amount,
        slippage: payload.slippage ?? "1.0",
      });
      url = `${BASE}/quote?${params}`;
      options = { method: "GET", headers: { accept: "application/json" } };

    } else if (action === "swap") {
      // payload: { from, to, amount, slippage, fromAddress, toAddress }
      const params = new URLSearchParams({
        apiKey: RANGO_KEY,
        fromBlockchain: payload.from.blockchain,
        fromTokenAddress: payload.from.address ?? "",
        fromSymbol: payload.from.symbol,
        toBlockchain: payload.to.blockchain,
        toTokenAddress: payload.to.address ?? "",
        toSymbol: payload.to.symbol,
        amount: payload.amount,
        slippage: payload.slippage ?? "1.0",
        fromAddress: payload.fromAddress,
        toAddress: payload.toAddress,
      });
      url = `${BASE}/swap?${params}`;
      options = { method: "GET", headers: { accept: "application/json" } };

    } else if (action === "status") {
      const params = new URLSearchParams({
        apiKey: RANGO_KEY,
        requestId: payload.requestId,
        txId: payload.txId,
      });
      url = `${BASE}/status?${params}`;
      options = { method: "GET", headers: { accept: "application/json" } };

    } else {
      return Response.json({ error: "Unknown action" }, { status: 400 });
    }

    const res = await fetch(url, options);
    const data = await res.json();
    return Response.json(data);

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});