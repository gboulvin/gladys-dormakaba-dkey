# Dormakaba dKey

Entriegeln Sie Ihre Dormakaba dKey-Schlösser aus Gladys über lokales Bluetooth.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Dormakaba dKey** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und tragen Sie ein:

- **Bluetooth-Adresse**: MAC-Adresse des Schlosses (z. B. `AA:BB:CC:DD:EE:FF`);
- **Aktivierungscode**: der Code der dKey-Karte;
- **Aktualisierungsintervall**: wie oft das Schloss gelesen wird (mindestens 60 s).

Nutzen Sie **Verbindung zum Schloss testen** und fügen Sie das Gerät dann aus der Erkennungsliste hinzu. Der Zugriff ist rein lokal: Der Gladys-Host muss in Bluetooth-Reichweite des Schlosses sein.

> **Einschränkung:** Diese Version enthält die Logik der Integration (Gerät, Szenen, Widget), aber noch keinen Bluetooth-Funktransport. Ein echtes Schloss ist daher nicht erreichbar; der Verbindungstest meldet es als nicht erreichbar.

## Verwendung

Das Gerät hat eine Funktion **Schloss** (1 = verriegelt) und eine Funktion **Batterie**. Ein dKey verriegelt sich selbst wieder: Sie können es nur **entriegeln** (Wert 0); Fernverriegelung wird abgelehnt.

## Szenen und Dashboards

- **Auslöser** _Schlossstatus geändert_: wird ausgelöst, wenn eine Messung das Schloss ver- oder entriegelt erkennt (Filter Schloss und Status; Variable `state`). Befehle aus Gladys lösen ihn nicht aus, um Szenenschleifen zu vermeiden.
- **Aktionen** _Schloss entriegeln_ (Ausgabe `unlocked`) und _Schloss aktualisieren_ (Ausgabe `locked`).
- **Widget** _Dormakaba-Schloss_: Status, Batterie, Verbindung und Entriegeln-Schaltfläche.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-dormakaba-dkey/issues).
