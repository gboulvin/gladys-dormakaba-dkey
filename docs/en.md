# Dormakaba dKey

Unlock your Dormakaba dKey locks from Gladys, over local Bluetooth.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Dormakaba dKey** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and fill in:

- **Bluetooth address**: MAC address of the lock (e.g. `AA:BB:CC:DD:EE:FF`);
- **Activation code**: the code of the dKey card;
- **Refresh interval**: how often the lock is read (60 s minimum).

Use **Test the connection to the lock**, then add the device from the discovery list. Access is local only: the Gladys host must be within Bluetooth range of the lock.

> **Limitation:** this version ships the integration logic (device, scenes, widget) but no Bluetooth radio transport yet, so a real lock cannot be reached. The connection test then reports the lock as unreachable.

## Usage

The device has a **Lock** feature (1 = locked) and a **Battery** feature. A dKey relocks by itself: you can only **unlock** it (set the value to 0); locking remotely is refused.

## Scenes and dashboards

- **Trigger** _Lock state changed_: fired when a read sees the lock locked or unlocked (filter by lock and state; variable `state`). Commands sent from Gladys do not fire it, to avoid scene loops.
- **Actions** _Unlock a lock_ (output `unlocked`) and _Refresh a lock_ (output `locked`).
- **Widget** _Dormakaba lock_: lock state, battery, connection and an unlock button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-dormakaba-dkey/issues).
