# CastIQ Fishing Conditions — Samsung / Android PWA

CastIQ is an installable mobile web app. This build refreshes weather/marine requests on a two-minute foreground interval (subject to network/API availability), and adds WorldTides tide-extrema predictions.

## Install on Samsung Android
1. Host this folder over HTTPS (for example GitHub Pages or Netlify).
2. Open the HTTPS URL in Samsung Internet or Chrome.
3. Browser menu > **Add to Home screen** / **Install app**.

The ZIP is not a signed APK and this chat cannot publish it to a public hosting account without access/credentials.

## Tides
Tide extrema are fetched from WorldTides API v3. Enter your WorldTides API key in the tide panel; the app stores the key in local browser storage on that device. API pricing/limits apply. Tide height datum and predictions are provider-dependent; check local official tide tables. If unavailable, the app shows no prediction rather than inventing times/heights. South African Hydrographic Office tide tables: https://www.sanho.co.za/Default.htm

## Data freshness & accuracy
- The app initiates a refresh every 120 seconds while visible, and when the user taps Refresh. A request timestamp is a **fetch time**, not proof the model itself was updated then.
- Open-Meteo forecasts are model forecasts, typically updated hourly or every few hours depending on the underlying model. A two-minute app polling interval cannot force models to update at that rate.
- No app can guarantee all data are under two minutes old; the UI explicitly distinguishes retrieval from forecast-model freshness.
- Fishing-score and bite-window suggestions are heuristics, not observed fish activity.
- Tide prediction data are estimates; confirm with official local tables and safety information.
