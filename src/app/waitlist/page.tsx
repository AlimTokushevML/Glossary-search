'use client';
import  Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function Page()  {
  return (
    <motion.div  initial="initial"
      animate="animate"
      variants={{
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.7 } },
      }} className="min-h-screen flex flex-col items-center justify-center p-8 bg-background">
      <motion.div  initial="initial"
      animate="animate"
      variants={{
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.7 } },
      }} className="max-w-4xl mx-auto text-center space-y-16">
        {/* Hero Section */}
        <motion.div  initial="initial"
      animate="animate"
      variants={{
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.7 } },
      }} className="space-y-8">
          <motion.h1  initial="initial"
      animate="animate"
      variants={{
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.7 } },
      }} className="text-hero font-serif leading-none">
            
          </motion.h1>
          <motion.p  initial="initial"
      animate="animate"
      variants={{
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.7 } },
      }} className="text-2xl md:text-3xl font-light tracking-wide max-w-2xl mx-auto leading-relaxed">
            Glossary Search
          </motion.p>
        </motion.div>

        {/* Divider */}
        <motion.div  initial="initial"
      animate="animate"
      variants={{
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.7 } },
      }} className="w-24 h-px bg-foreground mx-auto" />

        {/* Description */}
        <motion.div  initial="initial"
      animate="animate"
      variants={{
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.7 } },
      }} className="space-y-6 max-w-xl mx-auto">
          <motion.p  initial="initial"
      animate="animate"
      variants={{
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.7 } },
      }} className="text-lg font-light leading-loose">
            Experience the intersection of art and technology.
          </motion.p>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div  initial="initial"
      animate="animate"
      variants={{
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.7 } },
      }} className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
          <Link href="/auth/sign-in">
            <Button size="lg" className="min-w-[200px]">
              Sign In
            </Button>
          </Link>
          <Link href="/auth/sign-up">
            <Button size="lg" variant="outline" className="min-w-[200px]">
              Create Account
            </Button>
          </Link>
        </motion.div>

        {/* Footer Note */}
        <motion.div  initial="initial"
      animate="animate"
      variants={{
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.7 } },
      }} className="pt-16">
          <motion.p  initial="initial"
      animate="animate"
      variants={{
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.7 } },
      }} className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
            Where art professionalism meets innovation
          </motion.p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};


