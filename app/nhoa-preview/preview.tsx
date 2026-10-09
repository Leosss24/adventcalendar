"use client";
import { useState } from "react";
import { Calendar } from "../advent-app";
import type { NhoaDay } from "@/lib/nhoa-types";

export function NhoaDesignPreview({ days }: { days: NhoaDay[] }) {
  const [open, setOpen] = useState<NhoaDay | null>(null);
  return (
    <Calendar
      user={{ id: 0, username: "nhoa", displayName: "Nhoa", role: "admin" }}
      doors={days}
      open={open}
      setOpen={(d) => setOpen(d as NhoaDay | null)}
      logout={() => {
        window.location.href = "/";
      }}
      adminView
    />
  );
}
