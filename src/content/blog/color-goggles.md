---
title: "Color Goggles"
description: "A saturation manager for Intel and dual-graphics laptops, made by reverse engineering."
pubDate: 2018-01-27
status: withered
emoji: 🌈
starred: true
---

ColorGoggles is an extremely lightweight application that automatically manages your digital saturation (unlocked up to 320%) when opening certain games or software to enhance visibility.

![ColorGoggles](/img/cg/colorgoggles.png)

An alternative to VibranceGUI for Intel HD Graphics or dual-graphics laptops. The application is VAC safe. It uses the same functions as the Intel Control Panel but with the limits removed. Many professional players tweak their digital saturation for competitive advantage.

Intel did not release any public APIs. I had to make this tool by reverse engineering the Intel Control Panel and some related driver libraries.

## Installation

- Download and extract the .zip archive
- Open `C:\Windows\System32` and search for a file named `igfxDHLib.dll` (should be in the `DriverStore` subfolder)
- Copy `igfxDHLib.dll` in the same folder as `Color-Goggles.exe`
- Run `Color-Goggles.exe`

There are multiple versions of `igfxDHLib.dll` depending on your drivers version and device. You must use your own. If you can't find this file, your drivers are either too old or your device is not supported.

## Download

[Color-Goggles v1.0.1 on GitHub](https://github.com/daniele-salvagni/color-goggles/releases/download/v1.0.1/Color-Goggles-v1.0.1.zip)

Source code: [github.com/daniele-salvagni/color-goggles](https://github.com/daniele-salvagni/color-goggles/releases)

> ⚠️ Intel replaced the Intel Graphics Control Panel with a new Command Center which changed many things. This tool might not work on devices with the latest drivers.
