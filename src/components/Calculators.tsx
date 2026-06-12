/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Sliders, Sparkles, AlertTriangle, Play, HelpCircle } from 'lucide-react';

export default function Calculators() {
  const [activeCalc, setActiveCalc] = useState<'divider' | 'filter' | 'led'>('divider');

  // Voltage Divider State
  const [divVin, setDivVin] = useState<number>(12);
  const [divR1, setDivR1] = useState<number>(10000);
  const [divR2, setDivR2] = useState<number>(10000);

  // Filter Cutoff State
  const [filtR, setFiltR] = useState<number>(1000); // in ohms
  const [filtC, setFiltC] = useState<number>(0.1); // in uF

  // LED Resistor State
  const [ledVcc, setLedVcc] = useState<number>(5);
  const [ledColor, setLedColor] = useState<string>('red'); // red (2.0V), green (3.0V), blue (3.2V)
  const [ledIdesired, setLedIdesired] = useState<number>(20); // in mA

  // 1. Voltage Divider calculations
  const dividerResults = useMemo(() => {
    const rTotal = divR1 + divR2;
    if (rTotal <= 0) return { vOut: 0, current: 0, pR1: 0, pR2: 0 };
    const current = divVin / rTotal;
    const vOut = divVin * (divR2 / rTotal);
    const pR1 = current * current * divR1;
    const pR2 = current * current * divR2;
    return {
      vOut: Number(vOut.toFixed(3)),
      current: Number((current * 1000).toFixed(3)), // in mA
      pR1: Number(pR1.toFixed(4)),
      pR2: Number(pR2.toFixed(4))
    };
  }, [divVin, divR1, divR2]);

  // 2. RC Cutoff Filter Calculations
  const filterResults = useMemo(() => {
    if (filtR <= 0 || filtC <= 0) return { freq: 0, timeConstant: 0 };
    const cFarads = filtC * 1e-6;
    const freq = 1 / (2 * Math.PI * filtR * cFarads);
    const timeConstant = filtR * cFarads; // tau in seconds
    return {
      freq: freq > 1000 ? `${(freq / 1000).toFixed(2)} kHz` : `${freq.toFixed(1)} Hz`,
      freqHz: freq,
      timeConstant: (timeConstant * 1000).toFixed(3) // in ms
    };
  }, [filtR, filtC]);

  // Generate transfer response points for active RC filters
  const filterGraphPoints = useMemo(() => {
    if (filtR <= 0 || filtC <= 0) return "";
    const fc = filterResults.freqHz;
    if (!fc) return "";

    let points = [];
    // Calculate dB gain across a frequency scale from 0.01 * fc to 100 * fc
    const frequencies = Array.from({ length: 40 }, (_, i) => {
      const exponent = -2 + (i / 10); // logarithmic scale
      return fc * Math.pow(10, exponent);
    });

    frequencies.forEach((f, index) => {
      // Gain ratio H(f) = 1 / \sqrt{1 + (f/fc)^2}
      const ratio = 1 / Math.sqrt(1 + Math.pow(f / fc, 2));
      const db = 20 * Math.log10(ratio);

      // SVG coordinates x is logarithmic index, y is gain in dB (0 to -40dB)
      const x = (index / 39) * 260 + 20;
      const y = Math.min(130, Math.max(10, -db * 2.5 + 10)); // map 0dB to y=10 and -40dB to y=110
      points.push(`${x},${y}`);
    });

    return points.join(' ');
  }, [filtR, filtC, filterResults]);

  // 3. LED Limiting Resistor calculations
  const ledResults = useMemo(() => {
    let ledForwardVoltage = 2.0; // default red
    if (ledColor === 'green') ledForwardVoltage = 3.0;
    if (ledColor === 'blue') ledForwardVoltage = 3.2;

    const vDiff = ledVcc - ledForwardVoltage;
    if (vDiff <= 0) {
      return { rNeeded: 0, status: 'voltage-low', pResistor: 0 };
    }

    const iAmps = ledIdesired / 1000;
    const rNeeded = vDiff / iAmps;
    const pResistor = iAmps * iAmps * rNeeded;

    // Suggest closest standard E24 resistor value
    const standardResistors = [10, 22, 47, 100, 150, 220, 330, 470, 680, 1000, 1500, 2200, 4700, 10000];
    const closest = standardResistors.reduce((prev, curr) =>
      Math.abs(curr - rNeeded) < Math.abs(prev - rNeeded) ? curr : prev
    );

    return {
      rNeeded: Math.round(rNeeded),
      closestStandard: closest,
      pResistor: Number(pResistor.toFixed(3)),
      status: 'ok'
    };
  }, [ledVcc, ledColor, ledIdesired]);

  return (
    <div className="bg-slate-900 border border-slate-700 rounded p-6 shadow-lg">
      <div className="flex items-center space-x-3 mb-6">
        <Sliders className="text-amber-500" size={24} />
        <div>
          <h2 className="text-xl font-bold text-slate-100 font-display">Lab Workbench Calculators</h2>
          <p className="text-xs text-slate-400">Interactive quick-checks for homework and breadboard validation.</p>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex p-1 bg-slate-950 rounded space-x-1 mb-6">
        <button
          onClick={() => setActiveCalc('divider')}
          className={`flex-1 text-center py-2 text-xs font-bold rounded transition-all ${
            activeCalc === 'divider' ? 'bg-amber-500 text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Resistor Divider
        </button>
        <button
          onClick={() => setActiveCalc('filter')}
          className={`flex-1 text-center py-2 text-xs font-bold rounded transition-all ${
            activeCalc === 'filter' ? 'bg-amber-500 text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          RC Cutoff Filter
        </button>
        <button
          onClick={() => setActiveCalc('led')}
          className={`flex-1 text-center py-2 text-xs font-bold rounded transition-all ${
            activeCalc === 'led' ? 'bg-amber-500 text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          LED Resistor Limit
        </button>
      </div>

      {/* 1. Divider Workbench */}
      {activeCalc === 'divider' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Input Voltage (Vin): {divVin}V
              </label>
              <input
                type="range"
                min="1"
                max="30"
                step="0.5"
                value={divVin}
                onChange={(e) => setDivVin(parseFloat(e.target.value))}
                className="w-full accent-amber-500 bg-slate-950 h-2 rounded cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Resistor R1: {(divR1 / 1000).toFixed(1)}kΩ
              </label>
              <input
                type="range"
                min="100"
                max="100000"
                step="100"
                value={divR1}
                onChange={(e) => setDivR1(parseInt(e.target.value))}
                className="w-full accent-amber-500 bg-slate-950 h-2 rounded cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Resistor R2: {(divR2 / 1000).toFixed(1)}kΩ
              </label>
              <input
                type="range"
                min="100"
                max="100000"
                step="100"
                value={divR2}
                onChange={(e) => setDivR2(parseInt(e.target.value))}
                className="w-full accent-amber-500 bg-slate-950 h-2 rounded cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-slate-950 rounded p-5 border border-slate-800 flex flex-col justify-between">
            <div>
              <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest block mb-2 font-mono">Calculated Dividers</span>
              <div className="grid grid-cols-2 gap-4 animate-fade-in">
                <div>
                  <span className="text-xs text-slate-400 block">Vout Voltage</span>
                  <span className="text-2xl font-black text-slate-100 font-mono">{dividerResults.vOut}V</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Current draw</span>
                  <span className="text-xl font-bold text-slate-100 font-mono">{dividerResults.current} mA</span>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 my-3 py-3">
              <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest block mb-1 font-mono">Thermal Footprints</span>
              <div className="space-y-1 text-slate-300 text-xs font-mono">
                <div>Power R1: <span className={dividerResults.pR1 >= 0.25 ? "text-amber-400 font-bold" : "text-slate-400"}>{dividerResults.pR1}W</span></div>
                <div>Power R2: <span className={dividerResults.pR2 >= 0.25 ? "text-amber-400 font-bold" : "text-slate-400"}>{dividerResults.pR2}W</span></div>
              </div>
            </div>

            {(dividerResults.pR1 >= 0.25 || dividerResults.pR2 >= 0.25) && (
              <div className="bg-amber-950/40 text-amber-300 border border-amber-900 rounded p-3 text-xs flex items-start space-x-2 animate-pulse">
                <AlertTriangle size={16} className="text-amber-400 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Caution!</strong> Resistor dissipation exceeds <strong>0.25W (1/4 Watt)</strong>. Standard carbon draft resistors will overheat. Use metal power-clad packages or increase resistor values!
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. Low-pass Filter Workbench */}
      {activeCalc === 'filter' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Filter Resistance (R): {filtR >= 1000 ? `${(filtR / 1000).toFixed(1)} kΩ` : `${filtR} Ω`}
              </label>
              <input
                type="range"
                min="10"
                max="50000"
                step="10"
                value={filtR}
                onChange={(e) => setFiltR(parseInt(e.target.value))}
                className="w-full accent-amber-500 bg-slate-950 h-2 rounded cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Capacitance (C): {filtC.toFixed(3)} uF
              </label>
              <input
                type="range"
                min="0.001"
                max="10"
                step="0.005"
                value={filtC}
                onChange={(e) => setFiltC(parseFloat(e.target.value))}
                className="w-full accent-amber-500 bg-slate-950 h-2 rounded cursor-pointer"
              />
            </div>

            <div className="bg-slate-950 p-4 border border-slate-800 rounded">
              <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest block mb-2 font-mono">Transfer Function Gain graph</span>
              <svg viewBox="0 0 300 130" className="w-full h-24 overflow-visible">
                {/* Axes and grid */}
                <line x1="20" y1="10" x2="20" y2="120" stroke="#334155" strokeWidth="1" />
                <line x1="20" y1="110" x2="280" y2="110" stroke="#334155" strokeWidth="1" />
                <line x1="20" y1="10" x2="280" y2="10" stroke="#1e293b" strokeDasharray="2,2" />

                {/* Graph Title indicator */}
                <text x="25" y="24" fill="#64748b" fontSize="8" fontFamily="monospace">0 dB (Vout=Vin)</text>
                <text x="25" y="104" fill="#64748b" fontSize="8" fontFamily="monospace">-40 dB</text>
                <text x="150" y="125" fill="#f59e0b" fontSize="8.5" fontFamily="monospace" textAnchor="middle">Freq axis (0.01fc to 100fc)</text>

                {/* Transfer function curve */}
                {filterGraphPoints && (
                  <polyline
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                    points={filterGraphPoints}
                  />
                )}
              </svg>
            </div>
          </div>

          <div className="bg-slate-950 rounded p-5 border border-slate-800 flex flex-col justify-between">
            <div>
              <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest block mb-2 font-mono">Cutoff frequency results</span>
              <div className="grid grid-cols-2 gap-4 animate-fade-in">
                <div>
                  <span className="text-xs text-slate-400 block">-3dB Frequency</span>
                  <span className="text-2xl font-black text-emerald-400 font-mono">{filterResults.freq}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Time Constant (tau)</span>
                  <span className="text-xl font-bold text-slate-100 font-mono">{filterResults.timeConstant} ms</span>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 my-3 py-3 text-xs text-slate-400 space-y-2 leading-relaxed">
              <div>
                <strong className="text-slate-200">System Formula:</strong> fc = 1 / (2 * π * R * C)
              </div>
              <p>
                This cutoff frequency defines the crucial point where active power gains drops to exactly half (-3dB) of the passband gain. Signals higher than this critical point are progressively attenuated at a first-order roll-off rate of <strong>-20 dB/decade</strong>.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 3. LED Workbench */}
      {activeCalc === 'led' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Supply Voltage (Vcc): {ledVcc}V
              </label>
              <input
                type="range"
                min="3"
                max="24"
                step="0.5"
                value={ledVcc}
                onChange={(e) => setLedVcc(parseFloat(e.target.value))}
                className="w-full accent-amber-500 bg-slate-950 h-2 rounded cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                LED Light Color (Typical Vf)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['red', 'green', 'blue'].map((color) => (
                  <button
                    key={color}
                    onClick={() => setLedColor(color)}
                    className={`py-2 text-xs font-bold rounded border capitalize transition-all ${
                      ledColor === color
                        ? 'border-amber-500 bg-amber-500/10 text-amber-500'
                        : 'border-slate-800 bg-slate-950 text-slate-400'
                    }`}
                  >
                    <span className={`inline-block w-2 h-2 rounded mr-2 ${
                      color === 'red' ? 'bg-red-500' : color === 'green' ? 'bg-green-500' : 'bg-blue-400'
                    }`}></span>
                    {color} ({color === 'red' ? '2.0V' : color === 'green' ? '3.0V' : '3.2V'})
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Target LED Current: {ledIdesired} mA
              </label>
              <input
                type="range"
                min="2"
                max="40"
                step="1"
                value={ledIdesired}
                onChange={(e) => setLedIdesired(parseInt(e.target.value))}
                className="w-full accent-amber-500 bg-slate-950 h-2 rounded cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-slate-950 rounded p-5 border border-slate-800 flex flex-col justify-between">
            {ledResults.status === 'voltage-low' ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4 animate-fade-in">
                <AlertTriangle size={32} className="text-rose-500 mb-2" />
                <span className="text-sm font-bold text-slate-100">Supply Voltage Too Low!</span>
                <span className="text-xs text-slate-400 mt-1">Your supply input (Vcc={ledVcc}V) must exceed the forward bias activation threshold of the dynamic LED!</span>
              </div>
            ) : (
              <div className="animate-fade-in h-full flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest block mb-2 font-mono">Required Limiter resistance</span>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs text-slate-400 block">Exact Value</span>
                      <span className="text-2xl font-black text-rose-400 font-mono">{ledResults.rNeeded} Ω</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 block">Standard E24</span>
                      <span className="text-xl font-bold text-slate-100 font-mono">{ledResults.closestStandard} Ω</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-850 my-3 py-3 text-xs">
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">Resistor power rating:</span>
                    <span className="text-slate-200 font-mono font-bold">{ledResults.pResistor}W</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">LED operating power:</span>
                    <span className="text-slate-200 font-mono">
                      {((ledIdesired / 1000) * (ledColor === 'red' ? 2.0 : ledColor === 'green' ? 3.0 : 3.2)).toFixed(3)}W
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  <strong>Lab Rule of Thumb:</strong> Standard indicator LEDs operate safely between <strong>10mA and 20mA</strong>. Driving current beyond 25mA can severely degrade diode junctions and lead to thermal runaways.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
