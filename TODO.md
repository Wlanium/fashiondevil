# FashionDevil Shop - Setup TODO

## Uebersicht

FashionDevil E-Commerce Shop basierend auf:
- **Backend**: Saleor 3.20 (GraphQL API)
- **Frontend**: Next.js 14 + Apollo Client
- **Payments**: Custom PayPal App
- **Fulfillment**: JTL-Connector fuer JTL-Wawi Integration
- **Config**: Zentrale Settings App im Dashboard

---

## Naechste Schritte

### 1. DNS Eintrag fuer JTL-Connector

Der JTL-Connector laeuft auf einer eigenen Subdomain.

```
saleor.fashiondevil.de -> [Server IP]
```

**Option A: A-Record**
```
Type: A
Name: saleor
Value: [Deine Server IP]
TTL: 300
```

**Option B: CNAME**
```
Type: CNAME
Name: saleor
Value: shop.fashiondevil.de
TTL: 300
```

---

### 2. Apps im Saleor Dashboard registrieren

1. Dashboard oeffnen: `https://shop.fashiondevil.de/dashboard/`
2. Einloggen als Admin
3. Navigiere zu **Apps** → **Install App from Manifest**

**Config App registrieren:**
```
Manifest URL: https://shop.fashiondevil.de/config/api/manifest
```

**PayPal App registrieren:**
```
Manifest URL: https://shop.fashiondevil.de/paypal/api/manifest
```

Nach der Registrierung erscheint "Shop Einstellungen" im Katalog-Menue.

---

### 3. Config App einrichten

Nach der Registrierung oeffne die Config App im Dashboard:

**PayPal Einstellungen:**
- Client ID: (aus PayPal Developer Dashboard)
- Client Secret: (aus PayPal Developer Dashboard)
- Modus: `sandbox` fuer Tests, `live` fuer Produktion

**JTL-Connector Einstellungen:**
- Token: Generiere ein sicheres Token (z.B. `openssl rand -hex 32`)
- JTL-Sync: Aktivieren wenn Wawi verbunden werden soll

---

### 4. PayPal Developer Account

Falls noch nicht vorhanden:

1. https://developer.paypal.com/ aufrufen
2. App erstellen unter "My Apps & Credentials"
3. Sandbox Credentials kopieren
4. In Config App eintragen

---

### 5. JTL-Wawi Connector einrichten

In JTL-Wawi:

1. **Onlineshop-Anbindung** oeffnen
2. **Neuer Shop** → **Sonstige** waehlen
3. Konfiguration:
   - **Connector URL**: `https://saleor.fashiondevil.de`
   - **Token**: Das Token aus der Config App
4. Verbindung testen
5. Sync-Einstellungen konfigurieren:
   - Auftraege: Saleor → Wawi (Pull)
   - Kunden: Saleor → Wawi (Pull)
   - Artikel: Wawi → Saleor (Push) - optional

---

## Architektur

```
                    ┌─────────────────────────────────────────┐
                    │         shop.fashiondevil.de            │
                    │              (Traefik)                  │
                    └─────────────────────────────────────────┘
                                      │
         ┌────────────────────────────┼────────────────────────────┐
         │                            │                            │
         ▼                            ▼                            ▼
    /graphql/                    /dashboard/                   /paypal/
    /media/                      /admin/                       /config/
         │                            │                            │
         ▼                            ▼                            ▼
┌─────────────────┐      ┌─────────────────┐           ┌─────────────────┐
│   Saleor API    │      │    Dashboard    │           │   PayPal App    │
│   (Port 8000)   │      │    (Port 80)    │           │   (Port 3001)   │
└─────────────────┘      └─────────────────┘           ├─────────────────┤
         │                                             │   Config App    │
         │                                             │   (Port 3002)   │
         ▼                                             └─────────────────┘
┌─────────────────┐
│   PostgreSQL    │
│   (Port 5432)   │
└─────────────────┘
┌─────────────────┐
│     Redis       │
│   (Port 6379)   │
└─────────────────┘

                    ┌─────────────────────────────────────────┐
                    │       saleor.fashiondevil.de            │
                    │           (JTL-Connector)               │
                    └─────────────────────────────────────────┘
                                      │
                                      ▼
                              ┌───────────────┐
                              │  JTL-Wawi     │
                              │  (Kassel)     │
                              └───────────────┘
```

---

## Container Uebersicht

| Container | Image | Port | Pfad/Domain |
|-----------|-------|------|-------------|
| fashiondevil-api | saleor:3.20 | 8000 | /graphql/, /media/ |
| fashiondevil-dashboard | saleor-dashboard | 80 | /dashboard/, /admin/ |
| fashiondevil-storefront | node:20-alpine | 3000 | / |
| fashiondevil-paypal | paypal-app | 3001 | /paypal/ |
| fashiondevil-config | config-app | 3002 | /config/ |
| fashiondevil-jtl | jtl-connector | 80 | saleor.fashiondevil.de |
| fashiondevil-db | postgres:15 | 5432 | intern |
| fashiondevil-redis | redis:7 | 6379 | intern |
| fashiondevil-worker | saleor:3.20 | - | Celery Worker |

---

## Nuetzliche Befehle

```bash
# Alle Container starten
docker compose up -d

# Logs anzeigen
docker compose logs -f [service]

# Container neustarten
docker compose restart [service]

# Rebuild nach Code-Aenderungen
docker compose build [service] && docker compose up -d [service]

# JTL-Connector testen
curl -X POST -H "Content-Type: application/json" \
  -d '{"jtlrpc":"2.0","method":"connector.identify","params":{},"id":1}' \
  https://saleor.fashiondevil.de/index.php
```

---

## Support

- Shop: https://fashiondevil.de
- Dashboard: https://shop.fashiondevil.de/dashboard/
- E-Mail: support@fashiondevil.de
