# FashionDevil Shop

Modern E-Commerce Shop mit Saleor Backend und eigenem HTML/CSS Frontend.

## Stack
- **Backend**: Saleor 3.20 (Python/Django + GraphQL)
- **Datenbank**: PostgreSQL 15
- **Cache**: Redis 7
- **Frontend**: Custom HTML/CSS/JavaScript
- **Reverse Proxy**: Traefik

## URLs
- **Shop**: https://fashiondevil.de
- **Admin Dashboard**: https://fashiondevil.de/admin
- **GraphQL API**: https://fashiondevil.de/graphql/

## Setup

1. fashiondevil.yml in Traefik anpassen (TLS-Passthrough entfernen)
2. Container starten:
   ```bash
   docker compose up -d
   ```

3. Datenbank initialisieren:
   ```bash
   docker exec -it fashiondevil-api python manage.py migrate
   docker exec -it fashiondevil-api python manage.py createsuperuser
   docker exec -it fashiondevil-api python manage.py populatedb --createsuperuser
   ```

4. Admin-Login:
   - URL: https://fashiondevil.de/admin
   - Email: admin@example.com (oder was du beim createsuperuser angegeben hast)

## Frontend anpassen
Dein HTML-Mockup kommt in `/frontend/index.html`. Die Datei nutzt die Saleor GraphQL API für Produktdaten.

## Produkte hinzufügen
Im Admin-Dashboard unter https://fashiondevil.de/admin kannst du:
- Produkte anlegen
- Kategorien erstellen
- Bilder hochladen
- Preise festlegen
