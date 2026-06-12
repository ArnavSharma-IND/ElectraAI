/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Search, Zap, Layers, Cpu, Compass } from 'lucide-react';
import { COMPONENT_DATABASE } from '../data/componentDb';
import { DBComponent } from '../types';

export default function ComponentDbExplorer() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedPart, setSelectedPart] = useState<DBComponent>(COMPONENT_DATABASE[0]);

  const categories = [
    { id: 'all', label: 'All Parts' },
    { id: 'transistors', label: 'BJTs & BJTMos' },
    { id: 'opamps', label: 'Op-Amps' },
    { id: 'regulators', label: 'Regulators' },
    { id: 'mcus', label: 'Microcontrollers' },
    { id: 'diodes', label: 'Power & Signal Diodes' }
  ];

  // Filter components
  const filteredParts = useMemo(() => {
    return COMPONENT_DATABASE.filter(part => {
      const matchSearch = part.partNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          part.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          part.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCat = activeCategory === 'all' || part.category === activeCategory;
      return matchSearch && matchCat;
    });
  }, [searchTerm, activeCategory]);

  return (
    <div className="bg-slate-900 border border-slate-700 rounded p-6 shadow-lg overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center space-x-3">
          <Layers className="text-amber-500 animate-pulse" size={24} />
          <div>
            <h2 className="text-xl font-bold text-slate-100 font-display">Components Parameter Catalog</h2>
            <p className="text-xs text-slate-400 font-medium">Standard parts reference library for hardware labs.</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search parts, functions, packages..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-64 bg-slate-950 border border-slate-800 rounded px-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 font-mono"
          />
          <Search size={14} className="absolute right-3.5 top-3 text-slate-500" />
        </div>
      </div>

      {/* Category selector */}
      <div className="flex overflow-x-auto pb-2 space-x-1 border-b border-slate-800 scrollbar-thin">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              setActiveCategory(cat.id);
              // Auto-select first in category
              const first = COMPONENT_DATABASE.find(p => cat.id === 'all' || p.category === cat.id);
              if (first) setSelectedPart(first);
            }}
            className={`whitespace-nowrap px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-all ${
              activeCategory === cat.id
                ? 'bg-slate-800 text-amber-500 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        {/* List side */}
        <div className="md:col-span-1 border-r border-slate-800/80 pr-0 md:pr-4 space-y-2 max-h-[350px] overflow-y-auto scrollbar-thin">
          {filteredParts.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500 font-mono">
              No matching parts located.
            </div>
          ) : (
            filteredParts.map((part) => (
              <button
                key={part.partNumber}
                onClick={() => setSelectedPart(part)}
                className={`w-full text-left p-3 rounded border transition-all flex items-start space-x-3.5 ${
                  selectedPart.partNumber === part.partNumber
                    ? 'bg-slate-950 border-amber-500 shadow-md'
                    : 'border-slate-800/60 hover:bg-slate-950/40 hover:border-slate-800 text-slate-300'
                }`}
              >
                <div className={`p-2 rounded ${
                  selectedPart.partNumber === part.partNumber ? 'bg-slate-900 text-amber-500' : 'bg-slate-950 text-slate-500'
                }`}>
                  {part.category === 'mcus' || part.category === 'opamps' ? <Cpu size={14} /> : <Zap size={14} />}
                </div>
                <div className="overflow-hidden">
                  <div className="font-bold text-slate-100 text-sm font-mono">{part.partNumber}</div>
                  <div className="text-[10px] text-slate-400 font-medium whitespace-nowrap overflow-hidden text-overflow-ellipsis select-none">{part.name}</div>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Details display side */}
        <div className="md:col-span-2 bg-slate-950/60 border border-slate-800/60 rounded p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 mb-4 gap-2 font-sans">
              <div>
                <span className="text-[10px] uppercase font-black text-amber-500 tracking-widest block mb-1 font-mono">
                  Active Reference: {selectedPart.category}
                </span>
                <span className="text-xl font-mono font-black text-slate-50">{selectedPart.partNumber}</span>
                <span className="text-xs text-slate-400 block mt-0.5 font-medium">{selectedPart.name}</span>
              </div>
              <span className="self-start sm:self-center px-3 py-1 rounded bg-slate-900 border border-slate-800 font-mono text-xs text-slate-300">
                {selectedPart.packageType}
              </span>
            </div>

            <div className="text-sm text-slate-300 leading-relaxed mb-4 font-normal">
              {selectedPart.description}
            </div>

            {/* Parameters Table */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block font-mono">Key Parameters & Specs</span>
              <div className="bg-slate-950 border border-slate-800/80 rounded overflow-hidden divide-y divide-slate-900/60 font-mono text-xs">
                {Object.entries(selectedPart.keySpecs).map(([specName, specVal]) => (
                  <div key={specName} className="flex px-4 py-2.5 justify-between hover:bg-slate-900/20">
                    <span className="text-slate-400">{specName}</span>
                    <span className="text-slate-100 font-medium">{specVal}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800/60 flex items-start space-x-2.5 text-xs font-sans">
            <Compass size={15} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <span className="text-slate-300 font-bold block mb-0.5 font-display">Typical Application Usage:</span>
              <span className="text-slate-400 italic leading-relaxed">{selectedPart.typicalApplication}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
