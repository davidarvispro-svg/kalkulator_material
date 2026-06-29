'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Pickaxe, Grid3X3, Hammer, Ruler, CheckCircle } from 'lucide-react';

import StepDimensions from './steps/StepDimensions';
import StepFoundation from './steps/StepFoundation';
import StepWalls from './steps/StepWalls';
import StepFloor from './steps/StepFloor';
import StepRoof from './steps/StepRoof';
import StepSummary from './steps/StepSummary';

const STEPS = [
  { id: 1, title: 'Dimensi', icon: Ruler },
  { id: 2, title: 'Fondasi', icon: Pickaxe },
  { id: 3, title: 'Dinding & Kolom', icon: Grid3X3 },
  { id: 4, title: 'Lantai', icon: Grid3X3 }, 
  { id: 5, title: 'Atap', icon: Home },
  { id: 6, title: 'Selesai', icon: CheckCircle }
];

export default function CalculatorWizard() {
  const [currentStep, setCurrentStep] = useState(1);

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  return (
    <div className="w-full max-w-4xl mx-auto bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white p-6 md:p-10 relative overflow-hidden">
      {/* Decorative gradient blob */}
      <div className="absolute top-[-10%] right-[-5%] w-64 h-64 rounded-full bg-blue-500/10 blur-3xl pointer-events-none"></div>
      
      {/* Step Indicator */}
      <div className="flex items-center justify-between mb-12 relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 rounded-full z-0"></div>
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-blue-500 rounded-full z-0 transition-all duration-500 ease-in-out"
          style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
        ></div>
        
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;
          const isPast = currentStep > step.id;
          
          return (
            <div key={step.id} className="relative z-10 flex flex-col items-center gap-2">
              <button 
                onClick={() => setCurrentStep(step.id)}
                disabled={step.id > currentStep}
                className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${isActive ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/30 scale-110' : isPast ? 'bg-blue-100 border-blue-500 text-blue-600 cursor-pointer' : 'bg-white border-slate-200 text-slate-400 cursor-not-allowed'}`}
              >
                <Icon size={isActive ? 20 : 18} />
              </button>
              <span className={`text-xs md:text-sm font-semibold hidden md:block ${isActive ? 'text-blue-600' : isPast ? 'text-slate-700' : 'text-slate-400'}`}>
                {step.title}
              </span>
            </div>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="min-h-[400px] relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {currentStep === 1 && <StepDimensions />}
            {currentStep === 2 && <StepFoundation />}
            {currentStep === 3 && <StepWalls />}
            {currentStep === 4 && <StepFloor />}
            {currentStep === 5 && <StepRoof />}
            {currentStep === 6 && <StepSummary />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Controls */}
      <div className="flex justify-between items-center mt-12 pt-6 border-t border-slate-100">
        <button
          onClick={prevStep}
          disabled={currentStep === 1}
          className={`px-6 py-3 rounded-xl font-semibold transition-all cursor-pointer ${currentStep === 1 ? 'opacity-0 pointer-events-none' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
        >
          Kembali
        </button>
        
        {currentStep < STEPS.length && (
          <button
            onClick={nextStep}
            className="px-8 py-3 rounded-xl bg-blue-600 text-white font-bold shadow-md hover:bg-blue-700 hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
          >
            Selanjutnya
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
