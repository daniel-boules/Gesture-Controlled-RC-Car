# Contributing

Thank you for your interest in this project. We are a small team of students, so please be patient with review times.

By taking part, you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Ask or report first

- Questions: see [SUPPORT.md](SUPPORT.md).
- Bugs and feature ideas: open a [GitHub issue](https://github.com/daniel-boules/Gesture-Controlled-RC-Car/issues) with the form. For anything larger than a small fix, please open an issue before you write code, so we can agree on the approach.
- Security problems: do not open a public issue. Follow [SECURITY.md](SECURITY.md).

## Set up the toolchain

You need [arduino-cli](https://arduino.github.io/arduino-cli/), the two ESP board packages and the `MPU6050` library:

```bash
arduino-cli config init
arduino-cli config add board_manager.additional_urls https://arduino.esp8266.com/stable/package_esp8266com_index.json
arduino-cli config add board_manager.additional_urls https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
arduino-cli core update-index
arduino-cli core install esp32:esp32
arduino-cli core install esp8266:esp8266
arduino-cli lib install MPU6050
```

## Check your change compiles

Run both commands from the repository root. The [compile workflow](.github/workflows/compile.yml) runs the same builds on every pull request.

```bash
arduino-cli compile --fqbn esp8266:esp8266:nodemcuv2 car_receiver
arduino-cli compile --fqbn esp32:esp32:esp32 glove_transmitter
```

There are no automated hardware tests. If your change affects behavior, say in the pull request what you tested on real boards and which board packages and versions you used.

## Branch and pull request flow

1. Fork the repository, or create a branch if you have write access.
2. Branch from `main` with a short name, for example `fix/receiver-failsafe` or `docs/wiring-diagram`.
3. Keep each pull request to one change. Write commit messages in the imperative mood ("Add a failsafe timeout").
4. Do not commit real MAC addresses, Wi-Fi credentials or other secrets. The sketches already contain one MAC address; do not add more.
5. Open a pull request against `main` and fill in the template. Wait for the compile workflow to pass.
6. A maintainer reviews it. We may ask for changes. We merge with a squash or a rebase, and keep the history linear.

## Style

- Match the surrounding Arduino C++ style: two-space indentation, `camelCase` for functions and variables, and `UPPER_CASE` for constants.
- Comment the reason for a value, not what the line does. Say where a constant came from if you measured it.
- Keep the two sketches in step: the packet structures `struct_anglesMessage` and `struct_encoderMessage` must be identical in both files.

## License

By contributing, you agree that your contribution is licensed under the [MIT License](LICENSE).
