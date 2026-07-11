"use client";

import { useState } from "react";
import { UploadArea } from "@/components/UploadArea";
import { ProcessingStep } from "@/components/ProcessingStep";
import { ResultCard } from "@/components/ResultCard";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (uploadedFile: File) => {
    setFile(uploadedFile);
    setIsProcessing(true);
    setError(null);

    const formData = new FormData();
    formData.append("audio", uploadedFile);

    try {
      // Backend URL (in production this should be an env variable)
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const response = await fetch(`${API_URL}/api/assess`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Something went wrong during processing.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Failed to process audio.");
      setFile(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 selection:bg-indigo-500/30">
      <main className="container mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-screen">
        {!file && !isProcessing && !result && (
          <div className="w-full max-w-3xl flex flex-col items-center text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl font-bold tracking-tight bg-gradient-to-br from-white to-neutral-500 bg-clip-text text-transparent">
                Perfect Your Pronunciation
              </h1>
              <p className="text-lg md:text-xl text-neutral-400 max-w-2xl mx-auto leading-relaxed">
                Upload a 30-45 second English audio clip. Our AI will analyze your speech, highlight mistakes, and give you actionable feedback to improve your accent and fluency.
              </p>
            </div>
            
            <UploadArea onUpload={handleUpload} />
            
            {error && (
              <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 max-w-md w-full">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 w-full text-left">
              <FeatureCard 
                title="Accurate Scoring" 
                desc="Get an overall score from 0-100 based on your fluency, hesitations, and pronunciation." 
              />
              <FeatureCard 
                title="Word-Level Feedback" 
                desc="See exactly which words you mispronounced with detailed suggestions for improvement." 
              />
              <FeatureCard 
                title="100% Private" 
                desc="Your audio is processed temporarily and deleted immediately. We do not store your recordings." 
              />
            </div>
          </div>
        )}

        {isProcessing && <ProcessingStep />}

        {result && !isProcessing && (
          <ResultCard result={result} onReset={handleReset} />
        )}
      </main>
      <footer className="py-6 text-center text-neutral-500 text-sm border-t border-neutral-800">
        <p>Built with Next.js & FastAPI. 100% Open Source.</p>
      </footer>
    </div>
  );
}

function FeatureCard({ title, desc }: { title: string, desc: string }) {
  return (
    <div className="p-6 rounded-2xl bg-neutral-900/50 border border-neutral-800 hover:border-neutral-700 transition-colors">
      <h3 className="font-semibold text-neutral-200 mb-2">{title}</h3>
      <p className="text-sm text-neutral-400 leading-relaxed">{desc}</p>
    </div>
  );
}
