# Gesture-Controlled RC Car

[![Compile](https://github.com/daniel-boules/Gesture-Controlled-RC-Car/actions/workflows/compile.yml/badge.svg)](https://github.com/daniel-boules/Gesture-Controlled-RC-Car/actions/workflows/compile.yml)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Platform: ESP32 / ESP8266](https://img.shields.io/badge/Platform-ESP32%20%2F%20ESP8266-blue.svg)
![Protocol: ESP-NOW](https://img.shields.io/badge/Protocol-ESP--NOW-green.svg)

A wireless RC car that you drive by tilting your hand. An **ESP32** with an MPU6050 motion sensor is worn on the hand and sends tilt angles over **ESP-NOW** (a peer-to-peer radio protocol from Espressif that needs no Wi-Fi router). An **ESP8266** on the car turns those angles into motor commands and reports wheel speed back.

We built this as a university robotics project at the German University in Cairo (Mechatronics Engineering).

## Table of contents

1. [Overview](#overview)
2. [How it works](#how-it-works)
3. [Repository structure](#repository-structure)
4. [Getting started](#getting-started)
5. [Build with arduino-cli](#build-with-arduino-cli)
6. [ESP-NOW pairing notes](#esp-now-pairing-notes)
7. [Limitations](#limitations)
8. [Contributing](#contributing)
9. [Authors](#authors)
10. [License](#license)

## Overview

| Property | Value |
|----------|-------|
| Transmitter MCU | ESP32 |
| Receiver MCU | ESP8266 (NodeMCU `nodemcuv2` board definition) |
| Sensor | MPU6050 over I2C; the sketch reads the accelerometer only |
| Link | ESP-NOW, both directions |
| Drive | Two DC motors, PWM speed and two direction pins each |
| Feedback | Two wheel encoders on the car, RPM sent back to the glove |
| Tasks | Two FreeRTOS tasks on the ESP32: one sends tilt data, one applies encoder feedback |

## How it works

```mermaid
flowchart LR
    subgraph Glove["Glove: ESP32"]
        IMU["MPU6050<br/>accelerometer"] --> TX["Send task<br/>tilt X and Y"]
        FB["Feedback task<br/>P correction"]
    end
    subgraph Car["Car: ESP8266"]
        RX["Receive and mix<br/>left/right PWM"] --> DRV["Motor driver"]
        DRV --> M["2 DC motors"]
        ENC["2 wheel encoders<br/>RPM every 1 s"]
    end
    TX -- "ESP-NOW: angles + corrections" --> RX
    ENC --> RX
    RX -- "ESP-NOW: rpm1, rpm2" --> FB
    FB -.-> TX
```

1. **Glove.** The ESP32 reads the MPU6050 acceleration on the X and Y axes every 100 ms and converts each to a tilt angle in degrees. It sends both angles, plus two correction terms, to the car in one ESP-NOW packet (`struct_anglesMessage`).
2. **Car.** The ESP8266 maps each angle from the range -45 to 45 degrees onto a PWM value from -1023 to 1023. X tilt sets forward and reverse speed. Y tilt sets steering. The two motors get `forward + steering` and `forward - steering`, plus the correction terms from the glove. The sign of each result sets the direction pins, and the magnitude (capped at 1023) sets the PWM duty.
3. **Feedback.** The car counts encoder pulses on pins D7 and D8 and computes `rpm1` and `rpm2` once per second. It sends them back to the glove, where a proportional controller (gain 0.1) compares the measured wheel speed with the tilt command and produces the two correction terms, `uForward` and `uSteering`, for the next packet.

### Glove transmitter (ESP32)

| Component | Detail |
|-----------|--------|
| Sensor | MPU6050 on I2C, SDA on GPIO 4, SCL on GPIO 5 |
| Send task | Reads acceleration, computes X and Y tilt angles, sends the packet every 100 ms |
| Feedback task | Every 100 ms, if new encoder data arrived, computes `uForward` and `uSteering` |
| Serial | 115200 baud; prints delivery status and received motor RPM |

### Car receiver (ESP8266)

| Component | Detail |
|-----------|--------|
| Motors | Speed (PWM) on D1 and D2; direction on D3 and D4 (motor 1) and D5 and D6 (motor 2) |
| PWM | 1 kHz, value range 0 to 1023 |
| Encoders | Interrupt inputs on D7 and D8, RPM computed once per second |
| Logic | On each received packet: maps angles, mixes the two motors, sets direction and PWM, then sends the latest RPM back |

## Repository structure

```
.
├── .github/                    # CI, Pages deploy, issue forms, Dependabot config
├── car_receiver/
│   └── car_receiver.ino        # ESP8266 receiver sketch
├── glove_transmitter/
│   └── glove_transmitter.ino   # ESP32 transmitter sketch
├── site/                       # Static project page (no build step)
├── CHANGELOG.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
├── README.md
├── SECURITY.md
└── SUPPORT.md
```

## Getting started

### Hardware

- 1x ESP32 development board
- 1x ESP8266 board (NodeMCU or similar; the receiver uses the `D1` to `D8` pin names)
- 1x MPU6050 breakout board
- 1x dual H-bridge motor driver
- 2x DC motors with encoders
- Batteries and any regulators your boards need

We do not provide a wiring diagram yet. The pin tables above and the constants at the top of each sketch are the reference.

### Software

- [Arduino IDE](https://www.arduino.cc/en/software) or [arduino-cli](https://arduino.github.io/arduino-cli/)
- ESP32 and ESP8266 board packages
- The `MPU6050` library from the Arduino Library Manager (the transmitter includes `MPU6050.h`). `esp_now.h` and `espnow.h` come with the board packages.

### Upload sequence

1. Find the Wi-Fi MAC address of each board. The sketches do not print it, so upload a short sketch that calls `WiFi.macAddress()` and prints the result, or read it from your board tooling.
2. In `glove_transmitter.ino`, set `broadcastAddress[]` to the ESP8266 MAC. The default `FF:FF:FF:FF:FF:FF` is a placeholder.
3. In `car_receiver.ino`, set `broadcastAddress[]` to the ESP32 MAC. The sketch ships with a specific MAC address that will not match your board.
4. Upload `car_receiver.ino` to the ESP8266 and `glove_transmitter.ino` to the ESP32.
5. Open the Serial Monitor at 115200 baud on the ESP32. You should see `Last Packet Send Status: Delivery success` and, once the car answers, the motor RPM lines.

## Build with arduino-cli

This is the same build the [compile workflow](.github/workflows/compile.yml) runs.

```bash
# 1. Add the two board package index URLs and update the index
arduino-cli config init
arduino-cli config add board_manager.additional_urls https://arduino.esp8266.com/stable/package_esp8266com_index.json
arduino-cli config add board_manager.additional_urls https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
arduino-cli core update-index

# 2. Install the cores and the library
arduino-cli core install esp32:esp32
arduino-cli core install esp8266:esp8266
arduino-cli lib install MPU6050

# 3. Compile each sketch
arduino-cli compile --fqbn esp8266:esp8266:nodemcuv2 car_receiver
arduino-cli compile --fqbn esp32:esp32:esp32 glove_transmitter
```

To upload, add `--upload --port <your port>` to the compile command, for example `--port /dev/ttyUSB0` on Linux or `--port COM3` on Windows.

The transmitter compiles on ESP32 Arduino core 2.x, 3.x and 4.0. The ESP-NOW callback signatures changed in core 3.x, and the sketch selects the right ones with `ESP_IDF_VERSION_MAJOR`.

## ESP-NOW pairing notes

- The transmitter sends control data to the MAC address in its `broadcastAddress`. The receiver sends encoder data to the MAC address in its own `broadcastAddress`.
- The receiver registers its peer on Wi-Fi channel 1. The transmitter registers its peer with channel 0, which means "the channel the board is currently on".
- If the car does not move: check both MAC addresses, board power, and that both Serial Monitors use 115200 baud.

## Limitations

- **MAC addresses are hard-coded.** The transmitter ships with a placeholder and the receiver with a fixed address. Each build needs editing by hand.
- **No encryption.** Both sketches register the peer with encryption off.
- **No failsafe on the car.** The receiver only changes motor output when a packet arrives. If the link drops, the motors keep the last command. Do not run the car near people or obstacles without a way to cut power.
- **No tests.** CI only checks that both sketches compile. Nothing runs on hardware or in a simulator.
- **No wiring diagram or schematic.**
- **Tilt only from the accelerometer.** Acceleration from moving the hand adds to the tilt reading. The sketch does not use the gyroscope.
- **Hand-tuned constants.** The encoder scale (`ENCODER_1_MAX_RPM`, `ENCODER_2_MAX_RPM`) and the feedback gains were set by observation on our hardware. They may not suit other motors.
- **Feedback is coarse.** RPM is updated once per second and the glove applies it in a task that runs every 100 ms.
- **Single-file sketches** with no configuration header, and some debug output left commented out.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Report bugs and ask questions through [GitHub issues](https://github.com/daniel-boules/Gesture-Controlled-RC-Car/issues). For security reports, see [SECURITY.md](SECURITY.md).

## Authors

| Name | Affiliation |
|------|-------------|
| Daniel Boules | Mechatronics Engineering, German University in Cairo |
| Andrew Abdelmalak | Mechatronics Engineering, German University in Cairo |
| Kirolous Magdy | Mechatronics Engineering, German University in Cairo |
| Youssef Youssry | Mechatronics Engineering, German University in Cairo |

## License

Distributed under the MIT License. See [LICENSE](LICENSE) for details.
