"use client";
import { useEffect, type RefObject } from "react";
import { dayPhotos } from "@/lib/nhoa-card-photos";

export function useNhoaCardPhotos(gridRef: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const grid = gridRef.current;
    if (!enabled || !grid) return;
    const framePhotos = () => {
      grid.querySelectorAll<HTMLElement>(".door").forEach(card => {
        const photo = dayPhotos[Number(card.dataset.day) - 1];
        if (!photo) return;
        const width = Math.max(1, card.clientWidth - 12);
        const height = Math.max(1, card.clientHeight - 12);
        const scale = Math.max(width / photo.width, height / photo.height) * photo.zoom;
        const imageWidth = photo.width * scale, imageHeight = photo.height * scale;
        const x = Math.max(width - imageWidth, Math.min(0, width * .56 - imageWidth * photo.x));
        const y = Math.max(height - imageHeight, Math.min(0, height * (photo.anchorY ?? .42) - imageHeight * photo.y));
        card.style.setProperty("--card-photo", `url("${photo.src}")`);
        card.style.setProperty("--card-photo-size", `${imageWidth}px ${imageHeight}px`);
        card.style.setProperty("--card-photo-position", `${x}px ${y}px`);
        card.classList.add("has-card-photo");
      });
    };
    const observer = new ResizeObserver(framePhotos);
    observer.observe(grid);
    framePhotos();
    return () => {
      observer.disconnect();
      grid.querySelectorAll<HTMLElement>(".has-card-photo").forEach(card => {
        card.classList.remove("has-card-photo");
        for (const name of ["--card-photo", "--card-photo-size", "--card-photo-position"]) card.style.removeProperty(name);
      });
    };
  }, [enabled, gridRef]);
}
