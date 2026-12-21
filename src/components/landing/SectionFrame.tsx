"use client";

import type { ReactNode } from "react";
import { SectionGuides } from "./SectionGuides";

interface SectionFrameProps {
  children: ReactNode;
  horizontal?: boolean;
}

export function SectionFrame({
  children,
  horizontal = false,
}: SectionFrameProps) {
  return (
    <div className="relative isolate w-full">
      <div className="relative z-0">{children}</div>
      <SectionGuides horizontal={horizontal} />
    </div>
  );
}
