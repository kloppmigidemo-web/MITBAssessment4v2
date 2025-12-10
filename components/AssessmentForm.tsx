import React, { useState } from 'react';
import { QUESTIONS, ANSWER_OPTIONS } from '../constants';

interface Props {
  onComplete: (answers: Record<number, string>) => void;
  onBack: () => void;
}

const AssessmentForm: React.FC<Props> = ({ onComplete, onBack }) => {
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const handleOptionChange = (questionId: number, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const isComplete = QUESTIONS.every(q => answers[q.id]);
  const progress = (Object.keys(answers).length / QUESTIONS.length) * 100;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isComplete) {
      onComplete(answers);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress Bar */}
      <div className="sticky top-0 bg-slate-50 pt-4 pb-4 z-10 mb-6">
        <div className="flex justify-between text-xs font-semibold text-slate-500 mb-2">
          <span>Assessment Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2.5">
          <div 
            className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 pb-20">
        {QUESTIONS.map((question, index) => (
          <div key={question.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-start gap-4 mb-4">
              <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold text-sm">
                {index + 1}
              </span>
              <p className="text-lg font-medium text-slate-800 pt-1">{question.text}</p>
            </div>
            
            <div className="flex flex-wrap gap-4 ml-12">
              {ANSWER_OPTIONS.map(option => (
                <label 
                  key={option} 
                  className={`flex items-center gap-3 px-5 py-3 rounded-lg border cursor-pointer transition-all ${
                    answers[question.id] === option 
                      ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500' 
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${question.id}`}
                    value={option}
                    checked={answers[question.id] === option}
                    onChange={() => handleOptionChange(question.id, option)}
                    className="w-4 h-4 text-blue-600 bg-white border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-slate-700 font-medium">{option}</span>
                </label>
              ))}
            </div>
          </div>
        ))}

        <div className="fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 p-4 flex justify-between items-center z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-2 text-slate-600 font-semibold hover:text-slate-900 transition"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={!isComplete}
              className={`px-8 py-3 rounded-lg font-bold shadow-md transition-all ${
                isComplete 
                  ? 'bg-blue-600 text-white hover:bg-blue-700 hover:scale-105' 
                  : 'bg-slate-300 text-slate-500 cursor-not-allowed'
              }`}
            >
              Submit Assessment
            </button>
        </div>
      </form>
    </div>
  );
};

export default AssessmentForm;