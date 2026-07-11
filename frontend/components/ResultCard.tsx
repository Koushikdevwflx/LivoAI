import { RefreshCw, Clock, Activity, AlertCircle } from "lucide-react";

export function ResultCard({ result, onReset }: { result: any, onReset: () => void }) {
  // Score styling logic
  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-400";
    if (score >= 70) return "text-yellow-400";
    return "text-red-400";
  };
  
  const getScoreBg = (score: number) => {
    if (score >= 90) return "bg-green-500/10 border-green-500/20";
    if (score >= 70) return "bg-yellow-500/10 border-yellow-500/20";
    return "bg-red-500/10 border-red-500/20";
  };

  const scoreColor = getScoreColor(result.score);
  const scoreBg = getScoreBg(result.score);
  
  // Highlight mistakes in transcript
  const renderTranscript = () => {
    if (!result.transcript) return <p className="text-neutral-500 italic">No transcript available.</p>;
    
    // We do a simple string replace for visual highlighting.
    // In a production app, mapping by start/end timestamps is more accurate.
    const mistakesWords = result.mistakes.map((m: any) => m.word.toLowerCase());
    
    return (
      <p className="text-lg leading-relaxed text-neutral-300">
        {result.transcript.split(" ").map((word: string, i: number) => {
          const cleanWord = word.replace(/[.,!?]/g, "");
          const isMistake = mistakesWords.includes(cleanWord.toLowerCase());
          
          if (isMistake) {
            return (
              <span key={i} className="bg-red-500/20 text-red-300 border-b border-red-500/50 rounded px-1 mx-1 cursor-help relative group">
                {word}
                {/* Tooltip */}
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-neutral-900 border border-neutral-700 rounded-lg text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-xl">
                  {result.mistakes.find((m: any) => m.word.toLowerCase() === cleanWord.toLowerCase())?.reason}
                </span>
              </span>
            );
          }
          return <span key={i}>{word} </span>;
        })}
      </p>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto animate-in slide-in-from-bottom-8 duration-700">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold text-white tracking-tight">Assessment Report</h2>
        <button 
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-xl transition-colors text-sm font-medium border border-neutral-700 hover:border-neutral-600"
        >
          <RefreshCw className="w-4 h-4" />
          Start Over
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className={`col-span-1 p-8 rounded-3xl border flex flex-col items-center justify-center ${scoreBg}`}>
          <div className="text-sm font-medium text-neutral-400 mb-2 uppercase tracking-widest">Overall Score</div>
          <div className={`text-7xl font-bold ${scoreColor}`}>
            {result.score}
            <span className="text-2xl text-neutral-500">/100</span>
          </div>
        </div>
        
        <div className="col-span-1 md:col-span-2 grid grid-cols-2 gap-4">
          <StatCard icon={<Activity />} label="Speaking Speed" value={result.speaking_speed} />
          <StatCard icon={<Clock />} label="Audio Duration" value={`${result.duration}s`} />
          <div className="col-span-2 p-6 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-neutral-200 mb-2">Key Takeaways</h4>
              <ul className="space-y-1">
                {result.suggestions.map((s: string, i: number) => (
                  <li key={i} className="text-sm text-neutral-400">{s}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="p-8 rounded-3xl bg-neutral-900 border border-neutral-800 mb-6 shadow-2xl">
        <h3 className="text-xl font-semibold text-white mb-4">Transcript</h3>
        {renderTranscript()}
      </div>

      {result.mistakes.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-white mb-4 mt-8 px-2">Identified Issues</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {result.mistakes.map((m: any, idx: number) => (
              <div key={idx} className="p-5 rounded-2xl bg-neutral-900/50 border border-red-500/20 hover:border-red-500/40 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold text-lg text-white bg-red-500/10 px-3 py-1 rounded-lg text-red-300">
                    "{m.word}"
                  </span>
                  <span className="text-xs font-mono text-neutral-500">Conf: {m.confidence}</span>
                </div>
                <p className="text-sm font-medium text-red-400 mb-1">{m.reason}</p>
                <p className="text-sm text-neutral-400">{m.suggestion}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 flex flex-col justify-between">
      <div className="flex items-center gap-3 text-neutral-400 mb-4">
        <div className="w-5 h-5">{icon}</div>
        <span className="text-sm font-medium">{label}</span>
      </div>
      <div className="text-2xl font-semibold text-white">{value}</div>
    </div>
  );
}
