import { NETWORK_PASSPHRASE } from "../constants/registry";

class FortressClient {
  constructor() {
    this.networkPassphrase = NETWORK_PASSPHRASE;
    this.baseUrl = "/api";
  }

  async request(endpoint, options = {}) {
    const response = await fetch(this.baseUrl + endpoint, {
      credentials: "same-origin",
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers
      }
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(result?.error || "The request could not be completed.");
    }
    return result;
  }

  async register(username, email, password) {
    return this.request("/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password })
    });
  }

  async submitTransaction(payload) {
    return this.request("/transactions", {
      method: "POST",
      body: typeof payload === "string" ? payload : JSON.stringify(payload)
    });
  }
}

export const fortressClient = new FortressClient();
