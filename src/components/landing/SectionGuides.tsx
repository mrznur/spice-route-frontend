"use client";

interface SectionGuidesProps {
  horizontal?: boolean;
}

export function SectionGuides({ horizontal = false }: SectionGuidesProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-1/2 z-20 block w-full max-w-[1360px] -translate-x-1/2"
    >
      {/* Vertical margin guides */}
      <div className="absolute inset-y-0 left-3 w-px bg-[#AFAFAF] sm:left-5" />
      <div className="absolute inset-y-0 right-3 w-px bg-[#AFAFAF] sm:right-5" />

      {/* Optional horizontal frame borders */}
      {horizontal && (
        <>
          <div className="absolute left-0 right-0 top-0 border-t border-[#AFAFAF]" />
          <div className="absolute bottom-0 left-0 right-0 border-b border-[#AFAFAF]" />
        </>
      )}

      {/* Corner markers */}
      <span className="absolute left-2 top-0 size-2 -translate-y-1/2 rounded-full border border-[#AFAFAF] bg-[#F1F1F1] sm:left-4" />
      <span className="absolute right-2 top-0 size-2 -translate-y-1/2 rounded-full border border-[#AFAFAF] bg-[#F1F1F1] sm:right-4" />
      <span className="absolute bottom-0 left-2 size-2 translate-y-1/2 rounded-full border border-[#AFAFAF] bg-[#F1F1F1] sm:left-4" />
      <span className="absolute bottom-0 right-2 size-2 translate-y-1/2 rounded-full border border-[#AFAFAF] bg-[#F1F1F1] sm:right-4" />
    </div>
  );
}
