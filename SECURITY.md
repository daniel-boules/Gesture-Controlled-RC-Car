# Security policy

## Reporting a vulnerability

Please report security problems through GitHub private vulnerability reporting:

1. Open the [Security tab](https://github.com/daniel-boules/Gesture-Controlled-RC-Car/security) of this repository.
2. Choose **Report a vulnerability** and describe the problem.

Please do not open a public issue or pull request for a vulnerability. If the **Report a vulnerability** button is missing, open a public issue that asks for a private contact route and contains no details of the problem.

We are students working on this in our spare time. We aim to acknowledge a report within 7 days, but we cannot promise a fix date.

## Scope

This is hobby firmware for a toy-scale car. There are no releases to patch and no supported versions: only the latest commit on `main` is maintained.

In scope:

- Mistakes in the code that let a nearby radio device control the car or read its data in a way the design does not already allow.
- Memory-safety errors in the packet handling of either sketch, for example reading a packet shorter than the expected structure.
- Secrets, credentials or personal data committed to the repository.
- Unsafe settings in the GitHub workflows in `.github/workflows`.

Known and out of scope:

- The ESP-NOW link is not encrypted and the receiver does not authenticate the sender. Anyone within radio range who knows the receiver's MAC address can send it motion commands. This is a documented limitation in the [README](README.md), not a new finding. A change that adds encryption or sender checks is welcome as a pull request.
- The receiver has no failsafe if packets stop arriving. This is also listed in the README.
- Physical access to a board, including reading the flash or the Serial output.
- Problems in the ESP-IDF, the Arduino cores, ESP-NOW itself or the MPU6050 library. Please report those to their maintainers.
