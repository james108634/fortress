import requests
import json
import os
from datetime import datetime, timezone

# --- THE FORTRESS: ALFRED SENTINEL ---
# Version: 1.0.5 (Direct API Protocol)

class AlfredSentinel:
    def __init__(self):
        self.min_floor = 5.00
        
        # The Addresses
        self.cvt_code = "CVT"
        self.cvt_issuer = "GCVJDHYFV5RYJYECA4ENS5LAFEMXFGK5MJQKIOJYX2ICQDZRTI2EAMND"
        
        self.usdc_code = "USDC"
        self.usdc_issuer = "GA5ZSEJYB37JRC5AVCIA5MOP4AXC333S3NVLXPB6GEED7X3B24Y6LSTE"
        
        # Founder-only immediate alerting channel (satellite -> Fortress hub)
        self.alert_webhook = os.getenv("FORTRESS_ALERT_WEBHOOK", "").strip()
        self.alert_secret = os.getenv("FORTRESS_ALERT_SECRET", "").strip()
        self.founder_contact = os.getenv("FORTRESS_FOUNDER_CONTACT", "james@thefortress.tech").strip()
        self.satellite_chain = os.getenv("FORTRESS_SATELLITE_CHAIN", "stellar").strip()
        self.satellite_app = os.getenv("FORTRESS_SATELLITE_APP", "the-fortress").strip()

    def fetch_market_data(self):
        """Talks directly to Horizon via HTTPS, bypassing SDK validation."""
        url = "https://horizon.stellar.org/order_book"
        params = {
            "selling_asset_type": "credit_alphanum4",
            "selling_asset_code": self.cvt_code,
            "selling_asset_issuer": self.cvt_issuer,
            "buying_asset_type": "credit_alphanum4",
            "buying_asset_code": self.usdc_code,
            "buying_asset_issuer": self.usdc_issuer,
            "limit": 1
        }
        
        try:
            response = requests.get(url, params=params)
            data = response.json()
            
            if "bids" in data and len(data["bids"]) > 0:
                # The price is stored as a string in the 'price' field
                return float(data["bids"][0]["price"])
            return 0.0
        except Exception as e:
            print(f"[SYSTEM ERROR] API Request failed: {e}")
            return None

    def dispatch_founder_alert(self, event_code, status, price):
        """Sends founder-only alerts to the Fortress hub webhook."""
        if not self.alert_webhook:
            print("[WATCHDOG] Alert webhook not configured. Skipping founder notification.")
            return

        payload = {
            "event_code": event_code,
            "status": status,
            "price": price,
            "asset": self.cvt_code,
            "quote_asset": self.usdc_code,
            "notify_scope": "founder_only",
            "founder_contact": self.founder_contact,
            "source": {
                "app": self.satellite_app,
                "chain": self.satellite_chain
            },
            "hub": "the-fortress",
            "timestamp_utc": datetime.now(timezone.utc).isoformat()
        }

        headers = {"Content-Type": "application/json"}
        if self.alert_secret:
            headers["X-Fortress-Alert-Secret"] = self.alert_secret

        try:
            response = requests.post(self.alert_webhook, data=json.dumps(payload), headers=headers, timeout=8)
            if response.ok:
                print("[WATCHDOG] Founder-only alert delivered.")
            else:
                print(f"[WATCHDOG] Alert delivery failed ({response.status_code}).")
        except Exception as e:
            print(f"[WATCHDOG] Alert dispatch error: {e}")

    def monitor(self):
        price = self.fetch_market_data()
        if price is None: return

        print("\n" + "="*40)
        print(" ALFRED LIVE OVERSIGHT (Direct API) ")
        print("="*40)
        print(f"Current Market Bid: ${price:.2f}")
        
        if price == 0.0:
            print("Status: Illiquid - No active USDC buy orders.")
            self.dispatch_founder_alert(
                event_code="ALFRED_WATCHDOG_LIQUIDITY_GAP",
                status="illiquid",
                price=price
            )
        elif price < self.min_floor:
            print(f"Status: DEFENSE - Price is below the ${self.min_floor} floor.")
            self.dispatch_founder_alert(
                event_code="ALFRED_WATCHDOG_FLOOR_BREACH",
                status="defense",
                price=price
            )
        else:
            print(f"Status: STABLE - Price is healthy.")
        print("="*40 + "\n")

if __name__ == "__main__":
    AlfredSentinel().monitor()

