'use client';

import Image from "next/image";
import { MetaData, VogueVector } from "../types/document";
import { useEffect, useRef, useState } from "react";
import { Icons } from "@/components/Icons";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Search } from "lucide-react";
import { VogueCard } from "@/components/VogueCard";
import Link from "next/link";
import { motion } from "framer-motion";
import { authClient } from "@/lib/auth-client";
import { redirect } from "next/navigation";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import CheckoutPage from "@/components/CheckoutPage";
import convertToSubcurrency from "@/lib/convertToSubcurrency.ts";

// Initialize Stripe
if (process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY === undefined) {
  throw new Error("NEXT_PUBLIC_STRIPE_PUBLIC_KEY is not defined");
}
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY);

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

  const onLogOut = () => {
    authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          redirect("/waitlist");
        }
      }
    })
  }

  // Payment state
  const [showPayment, setShowPayment] = useState(false);
  const [hasSubscription, setHasSubscription] = useState(false);
  const amount = 139; // $139 per month

  const [isBootstrapping, setIsBootstrapping] = useState(false)
  const [isIndexReady, setIsIndexReady] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [results, setResults] = useState<MetaData['metadata'][]>([])
  const [query, setQuery] = useState("")
  const [visibleResults, setVisibleResults] = useState<MetaData['metadata'][]>([]);
  const [nextIndex, setNextIndex] = useState(0);

  const BATCH_SIZE = 100;

  const handleSearch = async (query: string) => {
    // Check if user has subscription before searching
    if (!hasSubscription) {
      setShowPayment(true);
      return;
    }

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
    // Check subscription status
    checkSubscriptionStatus();
    // Bootstrap if has subscription
    if (hasSubscription) {
      checkAndBootstrap(setIsBootstrapping, setIsIndexReady);
    }
  }, [hasSubscription]);

  const checkSubscriptionStatus = async () => {
    try {
      const session = await authClient.getSession();
      if (!session?.user?.id) return;

      // TODO: Check database for subscription status
      // For now, assume no subscription (they need to pay)
      setHasSubscription(false);
    } catch (error) {
      console.error('Failed to check subscription:', error);
    }
  };

  useEffect(() => {
    if (results.length) {
      const firstBatch = results.slice(0, BATCH_SIZE);
      setVisibleResults(firstBatch);
      setNextIndex(BATCH_SIZE);
    }
  }, [results]);

  const loadMore = () => {
    const nextBatch = results.slice(nextIndex, nextIndex + BATCH_SIZE);
    setVisibleResults(prev => [...prev, ...nextBatch]);
    setNextIndex(prev => prev + BATCH_SIZE);
  };

  // Show payment modal if no subscription
  if (showPayment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-2xl w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="border-[3px] border-foreground bg-background"
          >
            {/* Header */}
            <div className="bg-foreground text-background p-8 border-b-[3px] border-foreground">
              <h1 className="font-serif text-4xl font-bold mb-2">Premium Access</h1>
              <p className="text-lg opacity-90">Subscribe to unlock glossary search</p>
            </div>

            {/* Payment Content */}
            <div className="p-8">
              <div className="mb-8 text-center">
                <div className="font-serif text-6xl font-bold mb-2">${amount}</div>
                <div className="text-lg text-foreground/60">per month</div>
              </div>

              {/* Stripe Checkout */}
              <Elements
                stripe={stripePromise}
                options={{
                  mode: "subscription",
                  amount: convertToSubcurrency(amount),
                  currency: "usd",
                }}
              >
                <CheckoutPage amount={amount} />
              </Elements>

              <Button
                variant="outline"
                onClick={() => setShowPayment(false)}
                className="w-full mt-4"
              >
                Back to Search
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // Main search interface
  return (
    <motion.div
      className="relative min-h-screen bg-background"
      initial="initial"
      animate="animate"
      variants={{
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.7 } },
      }}
    >
      {/* Swiss Grid System */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="mx-auto h-full max-w-[1200px]">
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute top-0 h-full w-px bg-foreground/[0.05]"
              style={{ left: `${(i / 12) * 100}%` }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.03, duration: 0.4 }}
            />
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] px-4 py-24 lg:px-8 lg:py-32">
        {/* Masthead */}
        <motion.div
          className="mb-32 border-b-[3px] border-foreground pb-12"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="mb-8 flex items-baseline justify-between">
            <motion.div
              className="text-[10px] font-medium uppercase tracking-[0.15em] text-foreground"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              Art Intelligence
            </motion.div>

            <motion.div
              className="font-mono text-[10px] uppercase tracking-[0.15em] text-foreground/60"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              {new Date().toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "2-digit",
              })}

            </motion.div>

          </div>
     
          <motion.h1
            className="font-serif text-[clamp(3rem,8vw,4.5rem)] font-bold leading-[0.9] tracking-tight text-foreground"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Glossary
          </motion.h1>

          <motion.div
            className="mt-2 font-serif text-[clamp(2rem,5vw,3rem)] font-light leading-[0.9] tracking-tight text-foreground"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            Search
          </motion.div>

          <motion.span
            className="text-sm font-semibold"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            {!hasSubscription && (
              <Button
                onClick={() => setShowPayment(true)}
                className="mt-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white"
              >
                Subscribe for $139/month
              </Button>
            )}
          </motion.span>

          <motion.p
            className="mt-8 max-w-[680px] text-base font-light leading-[1.8] text-foreground/80"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
          >
            Premium search intelligence for the modern art professionals.
            Access curated insights from the world's leading fashion and art.
          </motion.p>
        </motion.div>

        {/* Search Interface */}
        <motion.div
          className="mx-auto mb-24 w-full max-w-4xl"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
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
        </motion.div>

        {/* Results */}
        {visibleResults && visibleResults.length > 0 && (
          <motion.div
            className="w-full"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { staggerChildren: 0.08 },
              },
            }}
          >
            <motion.div
              className="mb-12 flex items-center border-b border-foreground pb-3"
              variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
            >
              <h2 className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-foreground">
                Results
              </h2>
              <div className="mx-4 h-px flex-1 bg-foreground/20" />
              <div className="font-mono text-xs uppercase tracking-[0.15em] text-foreground/60">
                {visibleResults.length}
              </div>
            </motion.div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {visibleResults.map((vresult, index) => (
                <motion.div
                  key={vresult.id}
                  initial={index < BATCH_SIZE ? { opacity: 0, y: 20 } : {}}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index < BATCH_SIZE ? index * 0.05 : 0 }}
                >
                  <VogueCard
                    author={vresult.author}
                    date={vresult.date}
                    description={vresult.description}
                    id={vresult.id}
                    image_url={vresult.image_url}
                    name={vresult.name}
                    source_url={vresult.source_url}
                  />
                </motion.div>
              ))}
            </div>

            {nextIndex < results.length && (
              <Button variant={'secondary'} onClick={loadMore}>Load More</Button>
            )}     
          </motion.div>
        )}

        {/* Empty State */}
        {(!visibleResults || visibleResults.length === 0) && (
          <motion.div
            className="py-32 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="inline-block border-2 border-foreground p-16">
              <Search className="mx-auto mb-6 h-12 w-12 text-foreground/40" />
              <p className="font-mono text-xs uppercase tracking-[0.15em] text-foreground/60">
                Begin Search
              </p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Footer */}
      <motion.div
        className="absolute bottom-0 left-0 w-full border-t-[3px] border-foreground"
        initial={{ width: "0%" }}
        animate={{ width: "100%" }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      />
      <Button size="lg" className="min-w-[200px]" onClick={onLogOut}>
        Log Out
      </Button>
    </motion.div>
  );
  
}
