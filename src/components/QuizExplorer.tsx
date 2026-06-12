/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Award, BookOpen, AlertCircle, RefreshCw, CheckCircle, HelpCircle, ArrowRight } from 'lucide-react';
import { PRACTICE_QUIZZES } from '../data/quizzes';
import { QuizQuestion, CircuitCategory } from '../types';

interface QuizExplorerProps {
  onQuizComplete: (category: CircuitCategory, scoreDelta: number) => void;
}

export default function QuizExplorer({ onQuizComplete }: QuizExplorerProps) {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);

  const activeQuestion: QuizQuestion = PRACTICE_QUIZZES[currentIdx];

  const handleOptionSelect = (idx: number) => {
    if (hasSubmitted) return;
    setSelectedOpt(idx);
  };

  const handleSubmit = () => {
    if (selectedOpt === null || hasSubmitted) return;
    setHasSubmitted(true);

    const isCorrect = selectedOpt === activeQuestion.correctAnswer;
    if (isCorrect) {
      setScore(prev => prev + 1);
      onQuizComplete(activeQuestion.category, 20); // increment category mastery index!
    } else {
      onQuizComplete(activeQuestion.category, 5); // small effort points
    }
  };

  const handleNext = () => {
    setSelectedOpt(null);
    setHasSubmitted(false);

    if (currentIdx + 1 < PRACTICE_QUIZZES.length) {
      setCurrentIdx(currentIdx + 1);
    } else {
      setQuizFinished(true);

      // Save overall score to local storage
      const existingHistory = JSON.parse(localStorage.getItem('quiz_scores') || '[]');
      existingHistory.push({
        date: new Date().toISOString(),
        score: score + (selectedOpt === activeQuestion.correctAnswer ? 1 : 0),
        total: PRACTICE_QUIZZES.length
      });
      localStorage.setItem('quiz_scores', JSON.stringify(existingHistory));
    }
  };

  const handleReset = () => {
    setCurrentIdx(0);
    setSelectedOpt(null);
    setHasSubmitted(false);
    setScore(0);
    setQuizFinished(false);
  };

  return (
    <div className="bg-slate-900 border border-slate-700 rounded p-6 shadow-lg">
      <div className="flex items-center justify-between mb-6 border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-3">
          <BookOpen className="text-amber-500 animate-pulse" size={24} />
          <div>
            <h2 className="text-xl font-bold text-slate-100 font-display">Circuit Design Practice Quizzes</h2>
            <p className="text-xs text-slate-400 font-medium">Test and strengthen your electrical engineering fundamentals.</p>
          </div>
        </div>
        <div className="text-xs px-2.5 py-1 bg-amber-500/5 text-amber-500 border border-amber-500/25 rounded font-mono font-bold uppercase tracking-wider">
          Score: {score} / {PRACTICE_QUIZZES.length}
        </div>
      </div>

      {quizFinished ? (
        <div className="text-center py-10 flex flex-col items-center font-sans">
          <div className="w-16 h-16 bg-emerald-950/40 border border-emerald-800/40 rounded-full flex items-center justify-center mb-4">
            <Award className="text-emerald-400 animate-bounce" size={32} />
          </div>
          <h3 className="text-lg font-bold text-slate-100 uppercase tracking-wide font-display">Quiz Completed Successfully!</h3>
          <p className="text-slate-400 text-sm mt-1 max-w-sm font-normal">
            Great effort! You got <strong className="text-emerald-400">{score}</strong> correctly out of {PRACTICE_QUIZZES.length} design problems. Your mastery metrics have been updated.
          </p>
          <div className="flex space-x-3 mt-6">
            <button
              onClick={handleReset}
              className="flex items-center space-x-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 rounded text-xs font-bold text-slate-900 transition-all shadow-md"
            >
              <RefreshCw size={14} />
              <span>Retry Quiz set</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span className="font-bold uppercase tracking-wider text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/20 font-mono">
              {activeQuestion.category}
            </span>
            <span className="font-mono font-bold">
              Question {currentIdx + 1} of {PRACTICE_QUIZZES.length}
            </span>
          </div>

          <div className="text-slate-100 text-md font-medium leading-relaxed font-sans bg-slate-950/40 border border-slate-800/60 p-4 rounded text-sm">
            {activeQuestion.question}
          </div>

          {/* Options */}
          <div className="space-y-2.5">
            {activeQuestion.options.map((opt, idx) => {
              let btnClass = "border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-900/60";
              if (selectedOpt === idx) {
                btnClass = "border-amber-500 bg-amber-500/10 text-amber-500";
              }
              if (hasSubmitted) {
                if (idx === activeQuestion.correctAnswer) {
                  btnClass = "border-emerald-500 bg-emerald-950/30 text-emerald-300";
                } else if (selectedOpt === idx) {
                  btnClass = "border-rose-500 bg-rose-950/20 text-rose-300";
                } else {
                  btnClass = "border-slate-800/40 bg-slate-950/30 text-slate-600 pointer-events-none";
                }
              }

              return (
                <button
                  key={`${activeQuestion.id}-opt-${idx}`}
                  disabled={hasSubmitted}
                  onClick={() => handleOptionSelect(idx)}
                  className={`w-full text-left p-4.5 rounded border text-sm font-medium transition-all ${btnClass} flex items-center justify-between`}
                >
                  <span className="font-sans">{opt}</span>
                  {hasSubmitted && idx === activeQuestion.correctAnswer && (
                    <CheckCircle size={16} className="text-emerald-400" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Controls */}
          <div className="flex justify-end pt-2">
            {!hasSubmitted ? (
              <button
                disabled={selectedOpt === null}
                onClick={handleSubmit}
                className={`px-5 py-2.5 rounded font-bold text-xs transition-all flex items-center justify-center ${
                  selectedOpt === null
                    ? 'bg-slate-800/40 text-slate-500 border border-slate-800/80 cursor-not-allowed'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-900 shadow-sm font-bold'
                }`}
              >
                <span>Submit Answer</span>
                <ArrowRight size={14} className="ml-1.5" />
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white shadow-md rounded font-bold text-xs transition-all flex items-center justify-center"
              >
                <span>{currentIdx + 1 < PRACTICE_QUIZZES.length ? 'Next Question' : 'Finish Quiz'}</span>
                <ArrowRight size={14} className="ml-1.5" />
              </button>
            )}
          </div>

          {/* Explanation panel upon submission */}
          {hasSubmitted && (
            <div className="bg-slate-950 border border-slate-800 rounded p-5 mt-4 text-xs animate-fade-in">
              <div className="flex items-center space-x-2 text-amber-500 font-bold mb-2 font-mono">
                <AlertCircle size={14} />
                <span>Professor Maxwell's Step-by-Step Explanation:</span>
              </div>
              <div className="text-slate-300 leading-relaxed font-sans mb-3 font-normal">
                {activeQuestion.explanation}
              </div>
              {activeQuestion.formula && (
                <div className="mt-2.5 p-3 bg-slate-900 border border-slate-800/60 rounded font-mono text-[11px] text-emerald-400 flex justify-between items-center">
                  <span>Mathematical Core:</span>
                  <span className="font-bold">{activeQuestion.formula}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
