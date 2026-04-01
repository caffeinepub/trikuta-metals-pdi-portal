import { Camera, ImageOff, Loader2, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import type { Part } from "../backend";
import PartCard from "../components/PartCard";

interface PhotoSearchPageProps {
  parts: Part[];
}

interface MatchResult {
  part: Part;
  score: number;
}

async function computeHistogram(
  img: HTMLImageElement,
  canvas: HTMLCanvasElement,
): Promise<number[]> {
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, 64, 64);
  const data = ctx.getImageData(0, 0, 64, 64).data;
  const bins = 16;
  const hist = new Array(bins * 3).fill(0);
  for (let i = 0; i < data.length; i += 4) {
    const r = Math.floor((data[i] / 256) * bins);
    const g = Math.floor((data[i + 1] / 256) * bins);
    const b = Math.floor((data[i + 2] / 256) * bins);
    hist[r]++;
    hist[bins + g]++;
    hist[bins * 2 + b]++;
  }
  return hist;
}

function histIntersection(a: number[], b: number[]): number {
  let intersect = 0;
  let sumA = 0;
  for (let i = 0; i < a.length; i++) {
    intersect += Math.min(a[i], b[i]);
    sumA += a[i];
  }
  return sumA > 0 ? intersect / sumA : 0;
}

async function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export default function PhotoSearchPage({ parts }: PhotoSearchPageProps) {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [results, setResults] = useState<MatchResult[] | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResults(null);
  }

  function handleClear() {
    setUploadedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setResults(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleFindMatches() {
    if (!uploadedFile || !canvasRef.current) return;
    setIsProcessing(true);
    setResults(null);

    try {
      const uploadedImg = await loadImage(previewUrl!);
      if (!uploadedImg) {
        setIsProcessing(false);
        return;
      }

      const canvas = canvasRef.current;
      const uploadedHist = await computeHistogram(uploadedImg, canvas);

      const scores: MatchResult[] = [];

      for (const part of parts) {
        if (!part.image) {
          scores.push({ part, score: 0 });
          continue;
        }
        try {
          const partImg = await loadImage(part.image.getDirectURL());
          if (!partImg) {
            scores.push({ part, score: 0 });
            continue;
          }
          const partHist = await computeHistogram(partImg, canvas);
          const score = histIntersection(uploadedHist, partHist);
          scores.push({ part, score });
        } catch {
          scores.push({ part, score: 0 });
        }
      }

      scores.sort((a, b) => b.score - a.score);
      setResults(scores.slice(0, 5));
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="px-4 pt-4 pb-4">
      <canvas ref={canvasRef} className="hidden" />

      <div className="mb-4">
        <h2 className="text-[#1A1A1A] font-bold text-xl tracking-tight">
          Photo Search
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          Upload a photo of any part to find matches
        </p>
      </div>

      {!previewUrl ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full bg-[#1A1A1A] border-2 border-dashed border-[#FFD700] rounded-2xl py-12 flex flex-col items-center justify-center gap-3 active:opacity-80 transition-opacity"
          data-ocid="photo.upload_button"
        >
          <div className="w-16 h-16 bg-[#FFD700] rounded-full flex items-center justify-center">
            <Camera size={28} className="text-[#1A1A1A]" />
          </div>
          <div className="text-center">
            <p className="text-[#F2F2F2] font-bold text-base">Upload Photo</p>
            <p className="text-[#B8BDC6] text-xs mt-1">Camera or Gallery</p>
          </div>
        </button>
      ) : (
        <div className="relative">
          <img
            src={previewUrl}
            alt="Uploaded part"
            className="w-full h-64 object-contain bg-[#1A1A1A] rounded-2xl"
          />
          <button
            type="button"
            onClick={handleClear}
            className="absolute top-3 right-3 bg-[#1A1A1A] border border-[#2D2D2D] rounded-full p-1.5"
            data-ocid="photo.close_button"
          >
            <X size={16} className="text-[#F2F2F2]" />
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
        data-ocid="photo.dropzone"
      />

      {uploadedFile && !isProcessing && (
        <button
          type="button"
          onClick={handleFindMatches}
          className="mt-4 w-full bg-[#FFD700] text-[#1A1A1A] font-bold text-base py-4 rounded-full active:opacity-80 transition-opacity uppercase tracking-wide"
          data-ocid="photo.primary_button"
        >
          <Upload size={18} className="inline mr-2 -mt-0.5" />
          Find Matching Parts
        </button>
      )}

      {isProcessing && (
        <div
          className="mt-4 flex flex-col items-center py-8"
          data-ocid="photo.loading_state"
        >
          <Loader2 size={32} className="text-[#FFD700] animate-spin" />
          <p className="text-gray-500 text-sm mt-3">Analyzing photo...</p>
        </div>
      )}

      {results && (
        <div className="mt-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-gray-500 text-xs uppercase tracking-widest font-semibold">
              Top Matches ({results.length})
            </span>
          </div>
          {results.length === 0 ? (
            <div
              className="flex flex-col items-center py-10 text-center"
              data-ocid="photo.empty_state"
            >
              <ImageOff size={40} className="text-gray-400 mb-3" />
              <p className="text-[#2D2D2D] font-semibold">No matches found</p>
              <p className="text-gray-500 text-sm mt-1">Try a clearer photo</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {results.map((r, i) => (
                <PartCard
                  key={String(r.part.id)}
                  part={r.part}
                  matchPercent={Math.round(r.score * 100)}
                  index={i}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
