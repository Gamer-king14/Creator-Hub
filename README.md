# Creator Hub

Responsive Oberfläche für eine Creator-Community mit Gruppenbeitritt per zweistelligem Code.

## Aktuelle Vorschau
- Startfenster: Gruppe beitreten oder als Owner eine Gruppe erstellen
- Owner kann einen neuen zweistelligen Beitrittscode erzeugen
- Gruppenname in den Gruppeneinstellungen ändern
- Chat mit mehreren Themenkanälen
- Responsive Darstellung für Smartphone, Tablet und Desktop

## Veröffentlichung
GitHub: **Settings → Pages → Deploy from a branch → main → /(root) → Save**.

## Wichtige Einschränkung
Dies ist noch ein Frontend-Prototyp. Gruppen, Code und Nachrichten werden im Browser lokal gespeichert. Ein Beitritt von einem anderen Gerät oder echter gemeinsamer Chat funktioniert noch nicht. Auch Owner-Rechte sind in dieser Vorschau nicht sicher geschützt.

Ein zweistelliger Code ist leicht zu erraten. Für einen echten Betrieb müssen wir Backend-Anmeldung, serverseitige Rollenprüfung, Rate-Limits, Code-Ablauf und gemeinsame Datenbank/Realtimedienste ergänzen. Der Owner darf nur serverseitig neue Codes erzeugen und Gruppenrechte ändern.
