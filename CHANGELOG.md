# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-02

### Added

- First version of the Dormakaba dKey integration, created from the Gladys JavaScript template.
- Lock device (state, battery) identified by its Bluetooth address, unlock command, periodic read.
- Scene trigger `lock_state_changed`, scene actions `unlock_door` and `refresh_lock`, dashboard widget `lock_status`.
- Manifest texts and documentation in English, French, German and Spanish; new cover image.

### Fixed

- Manifest: the `address` setting uses the `string` field type, so the store admission checks pass.

### Removed

- The template demo devices (weather station, switch, light, plug, motion sensor, camera) and the Open-Meteo example.

### Known limitations

- No Bluetooth radio transport is shipped yet (`src/dkey.js` takes an injectable transport): a real lock is not reachable.

[Unreleased]: https://github.com/gboulvin/gladys-dormakaba-dkey/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-dormakaba-dkey/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-dormakaba-dkey/releases/tag/v1.1.0
