from flask import Flask, render_template, request, jsonify
import requests
import threading
import time

app = Flask(__name__)
# Gegevens blijven alleen tijdelijk in het geheugen van deze lokale server.
settings = {"token": "", "pin": "V0", "template_id": "", "device_name": "", "server": "blynk.cloud"}
lock = threading.Lock()
BLYNK_URL = "https://blynk.cloud/external/api/get"

@app.get("/")
def home():
    return render_template("index.html")

def read_blynk(token, pin, server):
    # De Blynk External API gebruikt de Auth Token en datastream-pin.
    url = f"https://{server}/external/api/get"
    response = requests.get(url, params={"token": token, pin: ""}, timeout=10)
    if response.status_code in (400, 401):
        raise ValueError("Auth Token of datastream klopt niet. Controleer je Blynk-gegevens.")
    response.raise_for_status()
    raw = response.text.strip().strip('"')
    try:
        return float(raw)
    except ValueError:
        raise ValueError(f"Geen geldige temperatuur ontvangen van Blynk: {raw[:50]}")

@app.post("/api/connect")
def connect():
    data = request.get_json(silent=True) or {}
    token = str(data.get("token", "")).strip()
    pin = str(data.get("pin", "V0")).strip().upper()
    template_id = str(data.get("template_id", "")).strip()
    device_name = str(data.get("device_name", "")).strip()
    server = str(data.get("server", "blynk.cloud")).strip().replace("https://", "").replace("http://", "").strip("/")
    if not token:
        return jsonify(ok=False, error="Vul je Blynk Auth Token in."), 400
    if not (pin.startswith("V") or pin.startswith("D")):
        return jsonify(ok=False, error="Gebruik een datastream zoals V0."), 400
    if not server or "/" in server:
        return jsonify(ok=False, error="Vul een geldige Blynk-server in, bijvoorbeeld blynk.cloud."), 400
    try:
        value = read_blynk(token, pin, server)
    except (requests.RequestException, ValueError) as exc:
        return jsonify(ok=False, error=str(exc)), 502
    with lock:
        settings.update(token=token, pin=pin, template_id=template_id, device_name=device_name, server=server)
    return jsonify(ok=True, value=value, pin=pin, device_name=device_name)

@app.get("/api/temperature")
def temperature():
    with lock:
        current = dict(settings)
    if not current["token"]:
        return jsonify(ok=False, error="Nog niet ingelogd op Blynk."), 400
    try:
        value = read_blynk(current["token"], current["pin"], current["server"])
        return jsonify(ok=True, value=value, pin=current["pin"], timestamp=int(time.time()))
    except (requests.RequestException, ValueError) as exc:
        return jsonify(ok=False, error=str(exc)), 502

@app.post("/api/logout")
def logout():
    with lock:
        settings.update(token="", pin="V0", template_id="", device_name="", server="blynk.cloud")
    return jsonify(ok=True)

if __name__ == "__main__":
    # Alleen lokaal bereikbaar; niet openbaar op internet zetten.
    app.run(host="127.0.0.1", port=5000, debug=False)
