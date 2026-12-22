import { useEffect, useState } from "react";
import CrossChainSwap from "../../src/components/dashboard/CrossChainSwap.jsx";

const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || "https://thefortress.tech").replace(/\/+$/, "");

export default function App() {
  const [status, setStatus] = useState("checking");
  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/beartrap/status`, { headers: { Accept: "application/json" } })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("BearTrap API unavailable")))
      .then((data) => { if (active) setStatus(data.status || (data.ok ? "available" : "unavailable")); })
      .catch(() => { if (active) setStatus("unavailable"); });
    return () => { active = false; };
  }, []);
  return <main className="shell"><header><a href="https://thefortress.tech">The Fortress</a><span>BearTrap</span></header><div className="intro"><p>NON-CUSTODIAL WALLET INFRASTRUCTURE</p><h1>BearTrap</h1><p>Users retain control of their private keys. Keys are never sent to or held by The Fortress.</p><p className="status" role="status">API status: {status}</p></div><CrossChainSwap /><footer>Contact <a href="mailto:james@thefortress.tech">james@thefortress.tech</a></footer></main>;
}
