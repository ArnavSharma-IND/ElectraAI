/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum CircuitCategory {
  ANALOG = "Analog Circuits",
  DIGITAL = "Digital Electronics",
  EMBEDDED = "Embedded Systems",
  SIGNALS = "Signal Processing",
  POWER = "Power Electronics",
}

export interface SchematicComponent {
  id: string;
  type: 'resistor' | 'capacitor' | 'inductor' | 'diode' | 'led' | 'bjt_npn' | 'mosfet_n' | 'opamp' | 'vsource' | 'gnd' | 'node';
  label: string;
  value?: string;
  x: number; // grid coordinates (e.g. 0 to 100)
  y: number;
  rotation?: 0 | 90 | 180 | 270;
}

export interface SchematicConnection {
  from: string; // component ID or pin
  to: string;   // component ID or pin
  label?: string;
}

export interface CircuitSchematic {
  title: string;
  components: SchematicComponent[];
  connections: SchematicConnection[];
  description?: string;
}

export interface QuizQuestion {
  id: string;
  category: CircuitCategory;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  formula?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  schematic?: CircuitSchematic;
  isGenerating?: boolean;
}

export interface DBComponent {
  partNumber: string;
  category: 'resistors' | 'capacitors' | 'diodes' | 'transistors' | 'opamps' | 'regulators' | 'mcus';
  name: string;
  description: string;
  keySpecs: Record<string, string>;
  standardSymbols?: string[];
  typicalApplication?: string;
  packageType: string;
}

export interface FilterCalculatorState {
  rValue: number;
  rUnit: 'R' | 'K' | 'M';
  cValue: number;
  cUnit: 'pF' | 'nF' | 'uF';
  freq: number;
}
