import { useState, useRef } from "react";
import { UploadCloud, FileAudio, X } from "lucide-react";

export function UploadArea({ onUpload }: { onUpload: (file: File) => void }) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateAndSetFile = (file: File) => {
    setError(null);
    const validTypes = ["audio/mpeg", "audio/wav", "audio/x-m4a", "audio/aac", "audio/mp3", "audio/mp4", "audio/x-wav"];
    
    // Sometimes m4a is passed differently on different OS
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    const validExtensions = ["mp3", "wav", "m4a", "aac"];

    if (!validTypes.includes(file.type) && !validExtensions.includes(fileExtension || "")) {
      setError("Please upload a valid audio file (MP3, WAV, M4A, AAC).");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError("File size must be under 20MB.");
      return;
    }

    // Checking duration requires loading the file, we can let the backend handle the strict 30-45s check,
    // or do a quick check here. We'll do a quick check here using HTML5 Audio.
    const url = URL.createObjectURL(file);
    const audio = new Audio(url);
    
    audio.addEventListener("loadedmetadata", () => {
      URL.revokeObjectURL(url);
      const duration = audio.duration;
      if (duration < 30 || duration > 45) {
        setError(`Audio must be between 30 and 45 seconds. Yours is ${Math.round(duration)}s.`);
        return;
      }
      setSelectedFile(file);
    });

    audio.addEventListener("error", () => {
      URL.revokeObjectURL(url);
      setError("Could not read audio duration. Proceeding to upload...");
      setSelectedFile(file);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto mt-8">
      {!selectedFile ? (
        <div 
          className={`relative group flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-3xl transition-all duration-300 ease-in-out ${
            dragActive 
              ? "border-indigo-500 bg-indigo-500/10" 
              : "border-neutral-800 bg-neutral-900/50 hover:border-neutral-700 hover:bg-neutral-900"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept="audio/mp3,audio/wav,audio/m4a,audio/aac,audio/x-m4a"
            onChange={handleChange}
            className="hidden"
          />
          <div className="p-4 bg-neutral-800/50 rounded-full mb-4 group-hover:scale-110 transition-transform">
            <UploadCloud className="w-8 h-8 text-neutral-400 group-hover:text-indigo-400 transition-colors" />
          </div>
          <h3 className="text-xl font-medium text-neutral-200 mb-2">Click or drag audio here</h3>
          <p className="text-sm text-neutral-500 text-center">
            Supported formats: MP3, WAV, M4A, AAC<br/>
            Duration: 30 - 45 seconds
          </p>
        </div>
      ) : (
        <div className="p-6 bg-neutral-900/80 border border-neutral-800 rounded-3xl flex flex-col items-center">
          <div className="flex items-center gap-4 w-full mb-6">
            <div className="p-3 bg-indigo-500/20 rounded-xl">
              <FileAudio className="w-6 h-6 text-indigo-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-neutral-200 truncate">{selectedFile.name}</p>
              <p className="text-xs text-neutral-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
            <button 
              onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
              className="p-2 hover:bg-neutral-800 rounded-full transition-colors text-neutral-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <button
            onClick={() => onUpload(selectedFile)}
            className="w-full py-3 px-6 bg-white hover:bg-neutral-200 text-black font-medium rounded-xl transition-colors shadow-lg shadow-white/5"
          >
            Analyze Pronunciation
          </button>
        </div>
      )}
      
      {error && (
        <p className="mt-4 text-sm text-red-400 text-center">{error}</p>
      )}
    </div>
  );
}
