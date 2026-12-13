# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-12-13

### Added

- `glove_transmitter`: ESP32 sketch that reads tilt from an MPU6050 and sends it over ESP-NOW.
- `car_receiver`: ESP8266 sketch that drives two motors from the received tilt angles and reports wheel RPM back.
- Two-way ESP-NOW link between the glove and the car.
- README with architecture diagram, build steps and limitations.
- Compile workflow that builds both sketches with `arduino/compile-sketches`.

### Fixed

- The transmitter's ESP-NOW callbacks compile on ESP32 Arduino core 3.x and later.
- The compile workflow no longer requests `ESP8266WiFi` from the Library Manager.

[Unreleased]: https://github.com/daniel-boules/Gesture-Controlled-RC-Car/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/daniel-boules/Gesture-Controlled-RC-Car/releases/tag/v1.0.0
