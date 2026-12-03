TEMPERATUUR MONITOR - VS CODE

Start:
1. Open deze map in Visual Studio Code.
2. Open Terminal > New Terminal.
3. Voer uit: py -m pip install -r requirements.txt
4. Start: py app.py
5. Open http://127.0.0.1:5000

Inlogscherm:
- Template ID: optioneel; herkenningsveld, de Blynk uitlees-API gebruikt dit niet.
- Device Name: optioneel; naam die op het dashboard getoond wordt.
- Auth Token: verplicht; geheime sleutel van jouw Blynk-apparaat.
- Datastream/Virtual Pin: verplicht, bijvoorbeeld V0. Kies de pin waarop de temperatuur staat.
- Server: standaard blynk.cloud.

Beveiliging en werking:
- De Auth Token wordt via de lokale browserverbinding naar de Python-server gestuurd en alleen tijdelijk in het geheugen bewaard.
- Bij stoppen van app.py wordt de token uit het geheugen gewist.
- Deel de token niet en stel deze lokale ontwikkelserver niet openbaar beschikbaar.
- De website vraagt de waarde elke 5 seconden op via de Blynk External API.
- Grafiek en min/max worden alleen bijgehouden zolang de pagina open is; er is geen permanente historie.
- De ESP32 moet de temperatuur al naar de juiste Blynk datastream sturen.
