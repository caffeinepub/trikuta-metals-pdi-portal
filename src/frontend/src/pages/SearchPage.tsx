import { Skeleton } from "@/components/ui/skeleton";
import { Search, Settings2 } from "lucide-react";
import { useState } from "react";
import type { Part } from "../backend";
import PartCard from "../components/PartCard";

interface SearchPageProps {
  parts: Part[];
  isLoading: boolean;
}

export default function SearchPage({ parts, isLoading }: SearchPageProps) {
  const [query, setQuery] = useState("");

  const filtered =
    query.trim().length > 0
      ? parts.filter(
          (p) =>
            p.partNumber.toLowerCase().includes(query.toLowerCase()) ||
            p.partName.toLowerCase().includes(query.toLowerCase()),
        )
      : [];

  const showAll = query.trim().length === 0;

  return (
    <div>
      <div className="bg-[#FFD700] px-4 py-4" data-ocid="search.section">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#1A1A1A] opacity-60"
            />
            <input
              id="search-input"
              type="text"
              placeholder="Enter Part Number..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3.5 bg-[#1A1A1A] text-[#F2F2F2] placeholder-[#B8BDC6] rounded-full text-base outline-none focus:ring-2 focus:ring-[#FFD700] focus:ring-offset-2 focus:ring-offset-[#1A1A1A]"
              data-ocid="search.input"
            />
          </div>
          <button
            type="button"
            onClick={() => setQuery(query)}
            className="bg-[#1A1A1A] text-[#FFD700] px-5 py-3.5 rounded-full font-bold text-sm whitespace-nowrap hover:bg-[#2D2D2D] transition-colors"
            data-ocid="search.primary_button"
          >
            SEARCH
          </button>
        </div>
      </div>

      <div className="px-4 pt-4">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-[#1A1A1A] rounded-xl overflow-hidden">
                <Skeleton className="h-40 w-full bg-[#2D2D2D]" />
                <div className="p-3 space-y-2">
                  <Skeleton className="h-4 w-3/4 bg-[#2D2D2D]" />
                  <Skeleton className="h-3 w-1/2 bg-[#2D2D2D]" />
                </div>
              </div>
            ))}
          </div>
        ) : showAll ? (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Settings2 size={16} className="text-[#B8BDC6]" />
              <span className="text-[#B8BDC6] text-xs uppercase tracking-widest font-semibold">
                All Parts ({parts.length})
              </span>
            </div>
            {parts.length === 0 ? (
              <EmptyState text="No parts available yet" />
            ) : (
              <div className="grid grid-cols-2 gap-3 pb-4">
                {parts.map((p, i) => (
                  <PartCard key={String(p.id)} part={p} index={i} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Search size={16} className="text-[#B8BDC6]" />
              <span className="text-[#B8BDC6] text-xs uppercase tracking-widest font-semibold">
                Results for &ldquo;{query}&rdquo; ({filtered.length})
              </span>
            </div>
            {filtered.length === 0 ? (
              <EmptyState text={`No parts found for "${query}"`} />
            ) : (
              <div className="grid grid-cols-2 gap-3 pb-4">
                {filtered.map((p, i) => (
                  <PartCard key={String(p.id)} part={p} index={i} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div
      className="flex flex-col items-center justify-center py-16 text-center"
      data-ocid="search.empty_state"
    >
      <div className="w-20 h-20 bg-[#1A1A1A] rounded-full flex items-center justify-center mb-4">
        <Search size={32} className="text-[#FFD700]" />
      </div>
      <p className="text-[#2D2D2D] font-semibold">{text}</p>
      <p className="text-[#B8BDC6] text-sm mt-1">Try a different part number</p>
    </div>
  );
}
