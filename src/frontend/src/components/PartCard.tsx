import { Package } from "lucide-react";
import type { Part } from "../backend";

interface PartCardProps {
  part: Part;
  matchPercent?: number;
  index?: number;
}

export default function PartCard({
  part,
  matchPercent,
  index = 0,
}: PartCardProps) {
  const imageUrl = part.image ? part.image.getDirectURL() : null;

  return (
    <div
      className="bg-[#1A1A1A] rounded-xl overflow-hidden shadow-lg"
      data-ocid={`parts.item.${index + 1}`}
    >
      {/* Image */}
      <div className="w-full h-40 bg-white flex items-center justify-center relative">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={part.partName}
            className="w-full h-full object-contain"
            crossOrigin="anonymous"
          />
        ) : (
          <div className="flex flex-col items-center text-gray-400">
            <Package size={48} strokeWidth={1} />
            <span className="text-xs mt-1">No Image</span>
          </div>
        )}
        {matchPercent !== undefined && (
          <div className="absolute top-2 right-2 bg-[#FFD700] text-[#1A1A1A] text-xs font-bold px-2 py-1 rounded-full">
            {matchPercent}% Match
          </div>
        )}
      </div>
      {/* Info */}
      <div className="p-3">
        <h3 className="text-[#FFD700] font-bold text-base leading-tight">
          {part.partName}
        </h3>
        <p className="text-[#B8BDC6] text-xs mt-1 font-mono tracking-wider">
          {part.partNumber}
        </p>
        {part.category && (
          <span className="inline-block mt-1.5 bg-[#2D2D2D] text-[#B8BDC6] text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wide">
            {part.category}
          </span>
        )}
        {part.description && (
          <p className="text-[#B8BDC6] text-xs mt-2 line-clamp-2">
            {part.description}
          </p>
        )}
      </div>
    </div>
  );
}
