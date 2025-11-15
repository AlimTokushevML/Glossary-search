// VogueCard.tsx
import { VogueMetadata } from "@/app/types/document";
import Link from "next/link";
import React from "react";

interface VogueCardProps {
    author: string;
    date: string;
    description: string;
    id: string;
    image_url: string;
    name: string;
    source_url: string;
}


export const VogueCard = ({author, date, description, id, image_url, name, source_url}: VogueCardProps) => {


  return (
    <a
      href={source_url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block border border-foreground bg-background transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_32px_rgba(0,0,0,0.16)]"
    >
      <div className="aspect-[4/3] overflow-hidden border-b border-foreground">
        <img
          src={image_url}
          alt={name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-8">
        <h3 className="font-serif text-2xl font-bold leading-tight tracking-tight text-foreground mb-3">
          {name}
        </h3>
        <p className="text-base font-light leading-relaxed text-foreground/80 mb-6">
          {description}
        </p>
        <div className="flex items-center justify-between border-t border-foreground/10 pt-4">
          <div className="text-xs font-medium uppercase tracking-[0.15em] text-foreground/60 flex-row">
          By <p className="text-2xl font-bold">{author}</p> 
          </div>
          <div className="font-mono text-xs text-foreground/60">
            {date}
          </div>
        </div>
      </div>
    </a>
  );
};
