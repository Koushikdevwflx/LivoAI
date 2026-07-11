import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

export function ProcessingStep() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    // Fake progress steps for better UX while backend is processing
    const timers = [
      setTimeout(() => setStep(1), 2000), // "Uploading audio..."
      setTimeout(() => setStep(2), 5000), // "Transcribing with AI..."
      setTimeout(() => setStep(3), 9000), // "Analyzing pronunciation..."
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const steps = [
    "Uploading audio...",
    "Transcribing with AI...",
    "Analyzing pronunciation...",
    "Generating report..."
  ];

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center justify-center p-12 animate-in fade-in zoom-in-95 duration-500">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-xl animate-pulse"></div>
        <div className="p-4 bg-neutral-900 rounded-full border border-neutral-800 relative shadow-2xl">
          <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
        </div>
      </div>
      
      <h2 className="text-2xl font-bold text-white mb-6 tracking-tight">Processing your audio</h2>
      
      <div className="w-full space-y-4">
        {steps.map((text, idx) => (
          <div key={idx} className={`flex items-center gap-3 transition-opacity duration-500 ${idx <= step ? "opacity-100" : "opacity-30"}`}>
            <div className={`w-2 h-2 rounded-full ${idx === step ? "bg-indigo-500 animate-pulse" : (idx < step ? "bg-green-500" : "bg-neutral-600")}`} />
            <p className={`text-sm ${idx <= step ? "text-neutral-200" : "text-neutral-500"}`}>{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
