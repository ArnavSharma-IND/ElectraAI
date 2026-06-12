/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuizQuestion, CircuitCategory } from '../types';

export const PRACTICE_QUIZZES: QuizQuestion[] = [
  {
    id: "q_analog_1",
    category: CircuitCategory.ANALOG,
    question: "For a non-inverting operational amplifier config, feedback resistor Rf = 10kΩ and input resistor Rin = 2kΩ. What is the closed-loop voltage gain (Av)?",
    options: ["Av = 5", "Av = 6", "Av = -5", "Av = 1 + j5"],
    correctAnswer: 1,
    explanation: "For a non-inverting op-amp voltage configuration, the formula for closed-loop voltage gain is Av = 1 + (Rf / Rin). Given Rf = 10kΩ and Rin = 2kΩ, we calculate: Av = 1 + (10 / 2) = 1 + 5 = 6. Note that an inverting configuration has a gain of -Rf/Rin = -5.",
    formula: "Av = 1 + (Rf / Rin)"
  },
  {
    id: "q_analog_2",
    category: CircuitCategory.ANALOG,
    question: "Calculate the cutoff frequency (fc) of a passive low-pass RC filter with a resistor R = 1.5kΩ and capacitor C = 100nF.",
    options: ["fc = 1061 Hz", "fc = 159 Hz", "fc = 6283 Hz", "fc = 106.1 Hz"],
    correctAnswer: 0,
    explanation: "The formula for the cutoff frequency (-3dB point) of an RC passive filter is fc = 1 / (2 * π * R * C). Substituting R = 1500 Ω and C = 100 * 10^-9 F: fc = 1 / (2 * 3.14159 * 1500 * 100 * 10^-9) = 1 / 0.00094247 = 1061.03 Hz or 1.06 kHz.",
    formula: "fc = 1 / (2 * π * R * C)"
  },
  {
    id: "q_digital_1",
    category: CircuitCategory.DIGITAL,
    question: "A digital logic decoder needs to select one of 32 peripheral devices. How many input logic address pins are required?",
    options: ["4 pins", "5 pins", "8 pins", "16 pins"],
    correctAnswer: 1,
    explanation: "To address N discrete items, the number of digital line inputs required is log2(N). Since 2^5 = 32, a 5-to-32 line decoder requires exactly 5 address bits (pins).",
    formula: "Inputs = log2(Outputs)"
  },
  {
    id: "q_embedded_1",
    category: CircuitCategory.EMBEDDED,
    question: "In SPI (Serial Peripheral Interface) communication, which line is pulsed by the main controller to initiate data transmission to a specific target chip?",
    options: ["MOSI", "MISO", "SCK", "CS / SS (Chip Select / Slave Select)"],
    correctAnswer: 3,
    explanation: "SPI is an active-low bus structure where any specific peripheral is individually enabled/selected using its Chip Select (CS) or Slave Select (SS) line. Pulling this line low activates the chip's internal shift registers, enabling synchronization via SCK.",
    formula: "Active-Low Select (CS=0)"
  },
  {
    id: "q_signals_1",
    category: CircuitCategory.SIGNALS,
    question: "An analog-to-digital converter (ADC) has 12 bits of resolution and an input range of 0V to 3.3V. What is the step quantization voltage size (LSB resolution)?",
    options: ["0.806 mV", "0.268 mV", "2.75 mV", "1.61 mV"],
    correctAnswer: 0,
    explanation: "Quantization resolution (step size) is calculated as V_range / (2^n - 1) or V_range / 2^n. For a 12-bit ADC: 2^12 = 4096 levels. Step = 3.3V / 4095 = 0.0008058V = 0.806 mV.",
    formula: "V_step = V_ref / (2^N - 1)"
  },
  {
    id: "q_power_1",
    category: CircuitCategory.POWER,
    question: "What is the theoretical duty cycle (D) required for a DC-DC Buck converter to regulate an input voltage of 12V down to a stable 3.3V output?",
    options: ["D = 0.275 (27.5%)", "D = 0.364 (36.4%)", "D = 0.500 (50.0%)", "D = 0.120 (12.0%)"],
    correctAnswer: 0,
    explanation: "For an ideal step-down buck converter operating in Continuous Conduction Mode (CCM), the output voltage is related to the input voltage through duty cycle D: Vout = D * Vin. Rearranging: D = Vout / Vin = 3.3V / 12V = 0.275 or 27.5%.",
    formula: "Duty Cycle D = Vout / Vin"
  },
  {
    id: "q_power_2",
    category: CircuitCategory.POWER,
    question: "To prevent thermal breakdown, a power transistor dissipates 5W. The thermal resistance junction-to-ambient (Rθja) is 40°C/W. If the room temperature is 25°C, what is the estimated silicon junction temperature (Tj)?",
    options: ["Tj = 125°C", "Tj = 225°C", "Tj = 200°C", "Tj = 100°C"],
    correctAnswer: 1,
    explanation: "Thermal physics dictates Tj = Ta + (Pd * Rθja). Substituting the given numbers: Tj = 25°C + (5W * 40°C/W) = 25°C + 200°C = 225°C. This exceeds typical safe semiconductor thresholds (150°C), meaning a heat sink must be applied.",
    formula: "Tj = Ta + (Power * Rθja)"
  }
];
