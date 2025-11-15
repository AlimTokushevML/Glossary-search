'use client';


import Image from "next/image";
import { MetaData, VogueVector } from "./types/document";
import { useEffect, useState } from "react";
import { Icons } from "@/components/Icons";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Search } from "lucide-react";
import { VogueCard } from "@/components/VogueCard";
import Link from "next/link";


const runBootstrapProcedure = async () => {
  const response = await fetch("/api/bootstrap", {
    method: "POST",
    headers: {
      "Content-Type" : "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to initiate bootstrap process");
  }
}
const checkAndBootstrap = async (setIsBootstrapping: (isBootstrapping: boolean) => void, setIsIndexReady: (isIndexReady: boolean) => void) => {
setIsBootstrapping(true);
await runBootstrapProcedure();
setIsBootstrapping(false)
setIsIndexReady(true);
}


export default function Home() {
const [isBootstrapping, setIsBootstrapping] = useState(false)
const [isIndexReady, setIsIndexReady] = useState(false)
const [isSearching, setIsSearching] = useState(false)
const [results, setResults] = useState<MetaData['metadata'][]>([])
const [query, setQuery] = useState("")
const handleSearch = async (query: string) => {
setIsSearching(true);
setResults([])
const response = await fetch("/api/search", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",

  },
  body: JSON.stringify({query}),
});
if (!response.ok) {
  setIsSearching(false);
  const body = await response.json();
  console.log("Search failed:", body);
  throw new Error("Search request failed");
  
}

const results = await response.json();
console.log("Search results:", results)


setResults(Array.isArray(results.data) ? results.data : []);
setIsSearching(false);
}

  useEffect(() => {
checkAndBootstrap(setIsBootstrapping, setIsIndexReady);
  }, []);
return (
 <div className="relative min-h-screen bg-background">
      {/* Swiss Grid System - visible grid structure */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="mx-auto h-full max-w-[1200px]">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="absolute top-0 h-full w-px bg-foreground/[0.05]"
              style={{ left: `${(i / 12) * 100}%` }}
            />
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] px-4 py-24 lg:px-8 lg:py-32">
        {/* Masthead */}
        <div className="mb-32 border-b-[3px] border-foreground pb-12">
          <div className="mb-8 flex items-baseline justify-between">
            <div className="text-[10px] font-medium uppercase tracking-[0.15em] text-foreground">
              Art Intelligence
            </div>
            <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-foreground/60">
              {new Date().toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "2-digit",
              })}
            </div>
          </div>
          <h1 className="font-serif text-[clamp(3rem,8vw,4.5rem)] font-bold leading-[0.9] tracking-tight text-foreground">
            Glossary
          </h1>
          <div className="mt-2 font-serif text-[clamp(2rem,5vw,3rem)] font-light leading-[0.9] tracking-tight text-foreground">
            Search 
          </div>
          <span className="text-sm font-semibold">powered by <Link href="https://musedata.ai/">Musedata</Link> </span>
          <p className="mt-8 max-w-[680px] text-base font-light leading-[1.8] text-foreground/80">
            Premium search intelligence for the modern art professionals.
            Access curated insights from the world's leading fashion and business
            authority.
          </p>
        </div>

        {/* Search Interface */}
        <div className="mx-auto mb-24 w-full max-w-4xl">
          <div className="relative">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch(query)}
              className="h-12 border-2 rounded-none border-foreground bg-background pr-14 text-base font-light tracking-wide placeholder:text-foreground/40 focus-visible:ring-0 focus-visible:ring-offset-0"
              placeholder="ENTER SEARCH QUERY"
            />
            <Button
              onClick={() => handleSearch(query)}
              disabled={isSearching}
              className="absolute right-0 top-0 h-12 w-12 border-l-2 border-foreground bg-foreground text-background transition-all duration-300 hover:bg-background hover:text-foreground rounded-none"
            >
              {isSearching ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Search className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Results Section */}
        {results && results.length > 0 && (
          <div className="w-full">
            <div className="mb-12 flex items-center border-b border-foreground pb-3">
              <h2 className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-foreground">
                Results
              </h2>
              <div className="mx-4 h-px flex-1 bg-foreground/20" />
              <div className="font-mono text-xs uppercase tracking-[0.15em] text-foreground/60">
                {results.length}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {results.map((result) => (
                <VogueCard
                  key={result.id}
                  author={result.author}
                  date={result.date}
                  description={result.description}
                  id={result.id}
                  image_url={result.image_url}
                  name={result.name}
                  source_url={result.source_url}
                />
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {(!results || results.length === 0) && (
          <div className="py-32 text-center">
            <div className="inline-block border-2 border-foreground p-16">
              <Search className="mx-auto mb-6 h-12 w-12 text-foreground/40" />
              <p className="font-mono text-xs uppercase tracking-[0.15em] text-foreground/60">
                Begin Search
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Line */}
      <div className="absolute bottom-0 left-0 w-full border-t-[3px] border-foreground" />
    </div>
  );

}
