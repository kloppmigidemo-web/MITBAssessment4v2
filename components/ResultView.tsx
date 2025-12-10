import React from 'react';
import { AssessmentResult } from '../types';

interface Props {
  result: AssessmentResult;
  onRestart: () => void;
}

const ResultView: React.FC<Props> = ({ result, onRestart }) => {
  return (
    <div className="max-w-2xl mx-auto bg-white shadow-xl rounded-2xl overflow-hidden border border-slate-100">
      <div className="bg-blue-600 p-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/20 text-white text-3xl mb-4">
          ✨
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Analysis Complete</h2>
        <p className="text-blue-100">We have analyzed your MBTI-based responses.</p>
      </div>
      
      <div className="p-10 text-center">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-2">Recommended Training</h3>
        <div className="text-3xl font-extrabold text-slate-800 mb-6 bg-slate-50 inline-block px-6 py-3 rounded-lg border border-slate-200">
          {result.recommendation}
        </div>
        
        <p className="text-slate-600 leading-relaxed mb-8">
          Based on your responses, we have identified this specific area as a key opportunity for your professional development. An email has been sent to you with these details.
        </p>

        <div className="border-t border-slate-100 pt-8">
            <p className="text-xs text-slate-400 mb-4">Detailed copy sent to your email.</p>
            <button
            onClick={onRestart}
            className="text-blue-600 font-semibold hover:text-blue-800 hover:underline transition"
            >
            Start New Assessment
            </button>
        </div>
      </div>
    </div>
  );
};

export default ResultView;