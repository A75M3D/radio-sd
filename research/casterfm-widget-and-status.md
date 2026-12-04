# Caster.fm: player and broadcast status

Reviewed on 2026-12-04 against Caster.fm's public documentation.

- Caster.fm says Free Cloud users can use the provided embedded players; direct stream links require Cloud Plus. Its documented live-player embed requires the public token and theme/color, with channel ID optional. The required attribution links must remain in the embed markup, though the page may visually hide them. Source: https://www.caster.fm/help/cloud/api-documentation/widgets-players/
- Caster.fm's announcement for the responsive HTML5 widget says it includes stream-status updates, metadata, and cover art. Source: https://www.caster.fm/news/new-free-plan-html5-player-widget-now-available/
- Caster.fm's separate public status JSON requires the station's streaming-server domain and port. The private stats endpoint requires HTTP Basic authentication using the private token. The website repository does not contain the account's streaming-server domain/port, and a private token must never be placed in the client. Source: https://www.caster.fm/help/cloud/api-documentation/streaming-server-broadcast-status/

Implementation consequence: playback remains in the official embed; no standalone audio URL or custom `<audio>` element is used. The app must not claim it independently detects live/offline state. The widget itself is the source for playback and status; any station status shown elsewhere is explicitly labeled as manually set by an administrator.
