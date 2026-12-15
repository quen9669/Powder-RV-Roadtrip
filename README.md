# Powder RV Roadtrip — Calgary → US Rockies (Février 2027)

🌐 **Application en ligne :** https://quen9669.github.io/Powder-RV-Roadtrip/

Compagnon de road trip hiver en camping-car **CanaDream MH-A Maxi Motorhome** au départ de Calgary (19 février → 1er mars 2027, 10 nuits / 11 jours) pour 5 skieurs & snowboarders équipés du pass **Mountain Collective**.

## Fonctionnalités principales

- **Accueil & Cockpit « Aujourd’hui »** : compte à rebours avant Calgary, aperçu jour par jour (`J1..J11`), timeline interactive des réservations (Jackson Hole MC, Fireside Resort, Grand Targhee Lot 2, ESTA + I-94), tracker Mountain Collective et économie nette calculée.
- **Carte Interactive** : carte Leaflet (route + relief topo) avec tracés des scénarios, 8 stations, 30 spots camping-car / vidanges / propane, parcs d'hiver, supermarchés, ski shops, restos burgers, brasseries IPA et sources chaudes.
- **8 Fiches Stations détaillées** : Big Sky, Grand Targhee, Jackson Hole, Alta, Snowbird, Snowbasin, Banff Sunshine/Lake Louise, Whistler Blackcomb — avec galeries photos, **plans des pistes HD zoomables (450 %) + carte interactive OpenSnowMap**, météo temps réel Open-Meteo (altitude mi-montagne), **bulletins avalanche officiels**, Routes 511 et règles RV/bus UTA.
- **5 Itinéraires aux distances OSRM réelles** :
  1. **💥 Dégâts Dégâts Madame la Directrice** (3 376 km) — 4 stations coups de cœur + Jackson & Alta
  2. **🙋‍♂️ Benjam Préjent** (3 211 km) — faune Yellowstone (Lamar Valley) + Big Sky, Targhee, Jackson
  3. **🦛 Allons Allons** (3 440 km) — boucle 6 stations US dont Snowbasin
  4. **👑 Candice Baloche** (3 013 km) — boucle la plus reposante (US Nord + Banff/Lake Louise)
  5. **🎙️ Why Are You Gay?** (3 489 km) — défi 7 stations Mountain Collective (avec alertes de faisabilité)
- **Simulateur Budget à 5** : taux de change en direct (`CAD` / `USD` / `EUR`), conso hiver réelle (`32 L/100 km`), ESTA + I-94, bus UTA, Pass Nonresident Yellowstone, pourboires US (`18–20 %`), carnet de dépenses à 5 avec export CSV et 12 bons plans vérifiés.

## Données & Audit complet

Toutes les données vérifiées (adresses, téléphones `+1`, liens Google Maps, distances, tarifs et sources terrain) sont centralisées dans [`ROADTRIP_DATA_COMPLET.md`](./ROADTRIP_DATA_COMPLET.md).

## Développement local

```bash
npm install
npm run dev
npm run build
```
