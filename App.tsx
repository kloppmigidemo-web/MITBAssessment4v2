import React, { useState } from 'react';
import UserInfoForm from './components/UserInfoForm';
import AssessmentForm from './components/AssessmentForm';
import ResultView from './components/ResultView';
import { UserInfo, Step, AssessmentResult } from './types';

const App: React.FC = () => {
  const [step, setStep] = useState<Step>(Step.USER_INFO);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [result, setResult] = useState<AssessmentResult | null>(null);

  const handleUserInfoSubmit = (data: UserInfo) => {
    setUserInfo(data);
    setStep(Step.ASSESSMENT);
  };

  const handleAssessmentSubmit = async (answers: Record<number, string>) => {
    setStep(Step.PROCESSING);
    
    try {
      // Call the serverless function
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userInfo,
          answers
        }),
      });

      // Handle non-JSON responses (like Vercel 504/500 HTML pages)
      const contentType = response.headers.get("content-type");
      let data;
      if (contentType && contentType.indexOf("application/json") !== -1) {
        data = await response.json();
      } else {
        const text = await response.text();
        // Fix: Use the 'text' variable in the error message so it is not marked as unused
        throw new Error(`Server returned non-JSON response: ${response.status} ${response.statusText}. Details: ${text.slice(0, 100)}...`);
      }

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process assessment');
      }
      
      setResult({
        recommendation: data.recommendation,
        details: "Check your email for full details."
      });
      setStep(Step.RESULT);

    } catch (error: any) {
      console.error(error);
      alert(`Error: ${error.message || "An error occurred while processing your results. Please try again."}`);
      // Don't reset step immediately so user can try clicking submit again if it was a network blip
      setStep(Step.ASSESSMENT); 
    }
  };

  const handleRestart = () => {
    setUserInfo(null);
    setResult(null);
    setStep(Step.USER_INFO);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">M</div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">Migi-Te Assessment</h1>
          </div>
          {userInfo && step !== Step.RESULT && (
             <div className="text-sm text-slate-500 hidden sm:block">
               Candidate: <span className="font-semibold text-slate-700">{userInfo.name}</span>
             </div>
          )}
        </div>
      </header>

      <main className="flex-grow p-4 md:p-8">
        {step === Step.USER_INFO && (
          <div className="fade-in">
            <UserInfoForm onNext={handleUserInfoSubmit} />
          </div>
        )}

        {step === Step.ASSESSMENT && (
          <div className="fade-in">
            <AssessmentForm 
              onComplete={handleAssessmentSubmit} 
              onBack={() => setStep(Step.USER_INFO)}
            />
          </div>
        )}

        {step === Step.PROCESSING && (
          <div className="flex flex-col items-center justify-center h-[60vh] fade-in">
             <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-6"></div>
             <h3 className="text-xl font-semibold text-slate-700">Analyzing Responses...</h3>
             <p className="text-slate-500 mt-2">Calculating your MBTI alignment.</p>
          </div>
        )}

        {step === Step.RESULT && result && (
          <div className="fade-in">
            <ResultView result={result} onRestart={handleRestart} />
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-sm text-slate-400">
        &copy; {new Date().getFullYear()} Migi-Te Training. All rights reserved.
      </footer>
    </div>
  );
};

export default App;