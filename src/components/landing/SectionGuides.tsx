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
      {/* Shared, aligned vertical margin guides */}
      <div className="absolute inset-y-0 left-3 w-px bg-[#AFAFAF] sm:left-5" />
      <div className="absolute inset-y-0 right-3 w-px bg-[#AFAFAF] sm:right-5" />

      {/* Section dividers extend to the viewport edges, not just the content frame */}
      {horizontal && (
        <>
          <div className="absolute left-1/2 top-0 w-screen -translate-x-1/2 border-t border-[#AFAFAF]" />
          <div className="absolute bottom-0 left-1/2 w-screen -translate-x-1/2 border-b border-[#AFAFAF]" />
        </>
      )}
    </div>
  );
}
