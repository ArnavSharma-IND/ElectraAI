/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import {
  User,
  GraduationCap,
  Calendar,
  CheckCircle,
  FileCheck,
  BookMarked,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { CircuitCategory } from '../types';

interface UserDashboardProps {
  masteryScores: Record<string, number>;
  onSelectSavedCircuit: (title: string, prompt: string) => void;
}

export default function UserDashboard({ masteryScores, onSelectSavedCircuit }: UserDashboardProps) {
  // Convert mastery records to chart datasets
  const chartData = useMemo(() => {
    return [
      { subject: 'Analog Circuits', A: masteryScores[CircuitCategory.ANALOG] || 20, fullMark: 100 },
      { subject: 'Digital Logic', A: masteryScores[CircuitCategory.DIGITAL] || 25, fullMark: 100 },
      { subject: 'Embedded Systems', A: masteryScores[CircuitCategory.EMBEDDED] || 30, fullMark: 100 },
      { subject: 'Signal Processing', A: masteryScores[CircuitCategory.SIGNALS] || 20, fullMark: 100 },
      { subject: 'Power Electronics', A: masteryScores[CircuitCategory.POWER] || 15, fullMark: 100 },
    ];
  }, [masteryScores]);

  // Load quiz history logs
  const quizHistory = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('quiz_scores') || '[]');
    } catch {
      return [];
    }
  }, []);

  const totalQuizzes = quizHistory.length;
  const avgAccuracy = useMemo(() => {
    if (totalQuizzes === 0) return 0;
    const sum = quizHistory.reduce((acc: number, curr: any) => acc + (curr.score / curr.total), 0);
    return Math.round((sum / totalQuizzes) * 100);
  }, [quizHistory, totalQuizzes]);

  // Pre-configured typical circuits for study session shortcuts
  const savedCircuits = [
    {
      title: "Op-Amp Inverting Amp",
      category: "Analog Circuits",
      prompt: "Explain and draw an inverting op-amp configuration with a gain of -10, utilizing a 100k resistors and dual dual-power supply, step-by-step layout.",
      description: "Classical negative feedback voltage gain cell."
    },
    {
      title: "555 Astable Multivibrator",
      category: "Analog Circuits",
      prompt: "Show a 555-timer astable multivibrator, set up for 1kHz oscillation and 60% duty cycle. Give R1, R2, C calculations, step by step and LTSpice code.",
      description: "Clock generator, pulse-width modulator base."
    },
    {
      title: "NE5532 Active LP Filter",
      category: "Signal Processing",
      prompt: "Design a 2nd-order active Sallen-Key low-pass filter with 20dB gain and a cutoff frequency of 2kHz, using dual NE5532 opamps, step-by-step.",
      description: "Pruned frequency filter for musical elements."
    }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
      {/* 1. Profile Block & Competence Radar charts */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-700 rounded p-6 shadow-md flex flex-col justify-between">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-5 mb-5 gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded bg-slate-800 border border-slate-700 flex items-center justify-center text-amber-500 shadow-inner">
              <User size={22} />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <h2 className="text-lg font-bold text-slate-100 font-display">Lab student profile</h2>
                <span className="text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded font-bold font-mono">B.S. EE Candidate</span>
              </div>
              <p className="text-xs text-slate-400 font-medium font-sans">Level 2 Apprentice • Electronics Laboratory I</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-xs text-slate-400 font-mono">
            <Calendar size={14} />
            <span>Class: Spring 2026 Semester</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Radar details */}
          <div className="space-y-4">
            <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider block font-mono">Academics Competency Index</span>
            <p className="text-xs text-slate-400 leading-relaxed font-sans font-normal">
              This radar shows estimated subject mastery based on quiz iterations, classroom questions, and analytical computations. Ask the tutor questions on weak categories to raise ratings!
            </p>
            <div className="space-y-2 font-mono text-xs">
              {chartData.map((d) => (
                <div key={d.subject} className="flex justify-between items-center bg-slate-950/40 border border-slate-800 px-3 py-2 rounded">
                  <span className="text-slate-400 font-medium">{d.subject}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-slate-850 h-1.5 rounded overflow-hidden">
                      <div className="bg-amber-500 h-full rounded" style={{ width: `${d.A}%` }}></div>
                    </div>
                    <span className="font-bold text-slate-200 w-8 text-right">{d.A}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recharts elements */}
          <div className="h-64 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: '#94a3b8', fontSize: 9, fontFamily: 'monospace', fontWeight: 'bold' }}
                />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 8 }} />
                <Radar
                  name="Mastery"
                  dataKey="A"
                  stroke="#f59e0b"
                  fill="#f59e0b"
                  fillOpacity={0.25}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 2. Side Panel - Quiz logs & Saved Circuits shortcuts */}
      <div className="space-y-6">
        {/* Lab Stats */}
        <div className="bg-slate-900 border border-slate-700 rounded p-5 shadow-sm">
          <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest block mb-3 font-mono">Academic Stats</span>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-950/50 rounded p-3.5 border border-slate-800">
              <span className="text-[10px] text-slate-400 block mb-0.5 font-bold uppercase">Tasks Resolved</span>
              <span className="text-2xl font-black text-slate-50 font-mono">{totalQuizzes}</span>
              <span className="text-[9px] text-slate-500 block">completed quizzes</span>
            </div>
            <div className="bg-slate-950/50 rounded p-3.5 border border-slate-800">
              <span className="text-[10px] text-slate-400 block mb-0.5 font-bold uppercase">AVG Accuracy</span>
              <span className="text-2xl font-black text-slate-50 font-mono">{avgAccuracy}%</span>
              <span className="text-[9px] text-slate-500 block">score rating</span>
            </div>
          </div>
        </div>

        {/* Saved/Template circuits */}
        <div className="bg-slate-900 border border-slate-700 rounded p-5 shadow-sm">
          <div className="flex items-center space-x-2 text-slate-300 font-black mb-3">
            <BookMarked size={16} className="text-amber-500" />
            <span className="text-xs font-bold uppercase tracking-wider font-display">Bookmarked Circuits</span>
          </div>

          <div className="space-y-2.5">
            {savedCircuits.map((circ) => (
              <button
                key={circ.title}
                onClick={() => onSelectSavedCircuit(circ.title, circ.prompt)}
                className="w-full text-left p-3 bg-slate-950/40 hover:bg-slate-950 border border-slate-800 hover:border-amber-500/40 rounded transition-all flex items-start justify-between group"
              >
                <div className="overflow-hidden pr-3 font-sans">
                  <span className="text-[9px] font-mono text-amber-500 block mb-0.5">{circ.category}</span>
                  <span className="text-xs font-bold text-slate-200 group-hover:text-amber-400 block">{circ.title}</span>
                  <span className="text-[10px] text-slate-400 mt-1 block leading-normal">{circ.description}</span>
                </div>
                <ArrowRight size={14} className="text-slate-500 group-hover:text-amber-500 flex-shrink-0 mt-2 hover:translate-x-0.5 transition-transform" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
