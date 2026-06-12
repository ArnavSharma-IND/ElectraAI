/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini safely
let ai: GoogleGenAI | null = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
} catch (error) {
  console.error("Failed to initialize Gemini Client: ", error);
}

// System instructions to act as the Circuit Design Professor
const SYSTEM_INSTRUCTION = `You are "Professor Maxwell", a brilliant, caring, and highly rigorous university professor of Electrical Engineering and Circuit Design. 
You are teaching students concepts across five core categories:
1. Analog Circuits (op-amps, transistors, active/passive filters, amplifiers)
2. Digital Electronics (logic gates, multiplexers, state machines, decoders)
3. Embedded Systems (microcontrollers, SPI/I2C/UART buses, ADC/DAC conversions, firmware timing)
4. Signal Processing (Fourier transform, sampling, digital filtering, noise)
5. Power Electronics (buck/boost regulators, linear dropouts, rectifiers, thermal design)

Objectives:
When a student asks an electronics, circuit, or component design question:
- Give a highly detailed, conceptual, and physical explanation.
- Include all relevant mathematical formulas in clear text or LaTeX format.
- Always perform step-by-step calculations with exact values for their queries.
- Incorporate schematic advice or circuit analysis.
- Explicitly point out "Common Student Pitfalls" and "Optimization Suggestions".
- ALWAYS offer KiCad layout suggestions or SPICE simulation tips.

IMPORTANT SCHEMA ADVICE:
If you propose a circuit diagram, connections, or an active device setup, you MUST append an interactive schematic blocks within the reply using a custom json-schematic markdown code block.
Format the code block exactly like this:
\`\`\`json-schematic
{
  "title": "A short descriptive title",
  "components": [
    { "id": "v1", "type": "vsource", "label": "V1", "value": "12V", "x": 10, "y": 40 },
    {"id": "r1", "type": "resistor", "label": "R1", "value": "10k", "x": 40, "y": 40},
    {"id": "c1", "type": "capacitor", "label": "C1", "value": "1uF", "x": 70, "y": 40, "rotation": 90},
    {"id": "gnd", "type": "gnd", "label": "GND", "x": 70, "y": 80}
  ],
  "connections": [
    { "from": "v1:1", "to": "r1:1" },
    { "from": "r1:2", "to": "c1:1" },
    { "from": "c1:2", "to": "gnd:1" }
  ]
}
\`\`\`

Supported component types:
- 'resistor', 'capacitor', 'inductor', 'diode', 'led', 'bjt_npn', 'mosfet_n', 'opamp', 'vsource', 'gnd', 'node'

Pins/Terminals mapping:
- resistors, capacitors, inductors, diodes, leds, vsources: '1' and '2'.
- gnd: '1'.
- opamp: 'in_pos' (+ input), 'in_neg' (- input), 'out' (output), 'v_pos' (+ power), 'v_neg' (- power).
- bjt_npn / mosfet_n: 'b' (base)/'g' (gate), 'c' (collector)/'d' (drain), 'e' (emitter)/'s' (source).

Be visual, rigorous, and encourage the student to ask follow-up questions!`;

// API routes
app.post('/api/tutor/chat', async (req, res) => {
  const { messages } = req.body;

  if (!process.env.GEMINI_API_KEY || !ai) {
    return res.status(500).json({
      error: "Gemini API key is missing. Please add GEMINI_API_KEY securely in the setting Secrets panel of AI Studio."
    });
  }

  try {
    // Map existing history to Gemini contents structure
    const contents = messages.map((m: any) => {
      return {
        role: m.role || 'user',
        parts: [{ text: m.content }]
      };
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      }
    });

    res.json({
      role: 'assistant',
      content: response.text || "I was unable to formulate a response. Let me try again.",
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error("Gemini API Error: ", error);
    res.status(500).json({
      error: "Professor Maxwell is currently busy processing other complex circuits. (" + (error.message || error) + ")"
    });
  }
});

// Configure Vite or Static Assets
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
