/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DBComponent } from '../types';

export const COMPONENT_DATABASE: DBComponent[] = [
  {
    partNumber: "2N3904",
    category: "transistors",
    name: "General Purpose NPN BJT",
    description: "Ubiquitous through-hole NPN bipolar junction transistor used for low-power switching and amplification.",
    keySpecs: {
      "Max Collector-Emitter Voltage (Vceo)": "40V",
      "Max Collector Current (Ic)": "200mA",
      "DC Current Gain (hFE)": "100 - 300",
      "Transition Frequency (ft)": "300MHz",
      "Power Dissipation (Pd)": "625mW"
    },
    typicalApplication: "Simple LED switches, pre-amplifiers, low current relay drivers.",
    packageType: "TO-92 through-hole"
  },
  {
    partNumber: "2N3906",
    category: "transistors",
    name: "General Purpose PNP BJT",
    description: "The complementary PNP version of the 2N3904. Perfect companion for push-pull stages and high-side switching.",
    keySpecs: {
      "Max Collector-Emitter Voltage (Vceo)": "-40V",
      "Max Collector Current (Ic)": "-200mA",
      "DC Current Gain (hFE)": "100 - 300",
      "Power Dissipation (Pd)": "625mW"
    },
    typicalApplication: "High-side switching, analog signal steering, push-pull driver stages.",
    packageType: "TO-92 through-hole"
  },
  {
    partNumber: "IRF540N",
    category: "transistors",
    name: "N-Channel Power MOSFET",
    description: "Highly popular power MOSFET offering fast switching speeds, low ON-resistance (Rds_on), and high current carry capacity.",
    keySpecs: {
      "Drain-Source Voltage (Vdss)": "100V",
      "Continuous Drain Current (Id)": "33A",
      "Max Gate-Source Threshold (Vgs_th)": "4.0V",
      "On-Resistance (Rds_on)": "44 mOhm",
      "Total Gate Charge (Qg)": "72nC"
    },
    typicalApplication: "H-bridges, DC motor controllers, SMPS switch elements, solenoid drivers.",
    packageType: "TO-220 power tab package"
  },
  {
    partNumber: "LM741",
    category: "opamps",
    name: "Classic Operational Amplifier",
    description: "Historical general-purpose operational amplifier featuring short-circuit protection and latch-up immunity.",
    keySpecs: {
      "Supply Voltage Range": "±5V to ±18V",
      "Gain Bandwidth Product (GBW)": "1MHz",
      "Slew Rate": "0.5 V/us",
      "Input Offset Voltage": "1mV to 5mV",
      "Input Bias Current": "80nA"
    },
    typicalApplication: "Comparators, summing amplifiers, active filters, integrators.",
    packageType: "PDIP-8 through-hole / SOIC-8 SMD"
  },
  {
    partNumber: "NE5532",
    category: "opamps",
    name: "Dual Low-Noise Audio Op-Amp",
    description: "High-performance operational amplifier combining excellent DC and AC characteristics with very low distortion and noise.",
    keySpecs: {
      "Supply Voltage Range": "±3V to ±20V",
      "Equivalent Input Noise": "5 nV/√Hz",
      "Gain Bandwidth Product": "10MHz",
      "Slew Rate": "9 V/us",
      "Total Harmonic Distortion (THD)": "0.002%"
    },
    typicalApplication: "High-fidelity audio pre-amps, equalizer circuits, headphone drivers.",
    packageType: "DIP-8 / SOIC-8"
  },
  {
    partNumber: "LM7805",
    category: "regulators",
    name: "5V Linear Voltage Regulator",
    description: "Simple three-terminal positive linear regulator. Provides highly stable 5V output from any input source above 7V.",
    keySpecs: {
      "Output Voltage": "5.0V FIXED",
      "Dropout Voltage (Vdo)": "2.0V",
      "Max Input Voltage": "35V",
      "Max Output Current": "1.5A (with heatsink)",
      "Internal Protections": "Thermal overload, short circuit limit"
    },
    typicalApplication: "Providing pristine 5V logic rails for microcontrollers and transceivers.",
    packageType: "TO-220 through-hole / D2PAK"
  },
  {
    partNumber: "ESP32-WROOM-32E",
    category: "mcus",
    name: "Wi-Fi & Bluetooth MCU Module",
    description: "Extremely popular, cost-effective, high-performance dual-core microcontroller featuring integrated RF capabilities.",
    keySpecs: {
      "Core Processor": "Tensilica Xtensa Dual-Core 32-bit LX6",
      "Clock Frequency": "240MHz",
      "RAM / Flash": "520KB SRAM, 4MB Flash",
      "Wireless Connectivity": "Wi-Fi 82.11 b/g/n, Bluetooth v4.2 BR/EDR & BLE",
      "Peripheral Interfaces": "ADC, DAC, PWM, I2C, SPI, UART, Capacitive Touch"
    },
    typicalApplication: "Internet of Things (IoT) sensors, robotics, wireless controllers, smart home hubs.",
    packageType: "SMD-38 castellation module"
  },
  {
    partNumber: "ATmega328P-PU",
    category: "mcus",
    name: "8-bit AVR Microcontroller (Arduino Uno Core)",
    description: "Low-power CMOS 8-bit microcontroller based on the AVR enhanced RISC architecture. The brain behind the classical Arduino Uno.",
    keySpecs: {
      "Clock Speed": "Up to 20MHz",
      "Flash Memory": "32KB",
      "EEPROM / SRAM": "1KB / 2KB",
      "I/O Pins": "23 General Purpose pins",
      "ADC Channels": "6-channel 10-bit ADC"
    },
    typicalApplication: "Simple embedded sensors, education prototypes, DIY smart relays.",
    packageType: "DIP-28 through-hole socketable"
  },
  {
    partNumber: "1N4148",
    category: "diodes",
    name: "Fast Switching Signal Diode",
    description: "Ultra-fast silicon epitaxial planar signal diode used for high-speed signal switching.",
    keySpecs: {
      "Continuous Reverse Voltage (Vr)": "100V",
      "Forward Current (If)": "300mA",
      "Reverse Recovery Time (trr)": "4ns (extremely fast)",
      "Forward Voltage Drop (Vf)": "1.0V at 100mA"
    },
    typicalApplication: "High-speed logic gates, rectifier clippers, voltage snubber circuits, protection switches.",
    packageType: "DO-35 glass axial through-hole"
  },
  {
    partNumber: "1N4007",
    category: "diodes",
    name: "General Purpose Power Rectifier Diode",
    description: "Classical rugged power rectifier diode designed to handle high alternating voltages directly from main lines.",
    keySpecs: {
      "Max Recurrent Peak Reverse Voltage": "1000V",
      "Forward Current (If)": "1.0A",
      "Forward Voltage Drop (Vf)": "1.1V at 1.0A",
      "Reverse Leakage Current": "5uA"
    },
    typicalApplication: "Full-bridge AC-to-DC mains rectifiers, inductive motor inductive-kick flyback clamp.",
    packageType: "DO-41 plastic power package"
  }
];
