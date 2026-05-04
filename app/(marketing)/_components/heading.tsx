"use client";

import { useConvexAuth } from "convex/react";
import { ArrowRight } from "lucide-react";
import { SignInButton } from "@clerk/nextjs";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/spinner";

export const Heading = () => {
  const { isAuthenticated, isLoading } = useConvexAuth();

  return (
    <div className="max-w-4xl space-y-4 text-center">
      <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold tracking-tight">
        Write, Draw, Design. <br />
        The <span className="relative inline-block">
          Unified
          <svg className="absolute -bottom-2 left-0 w-full h-3 text-primary/20" viewBox="0 0 100 12" preserveAspectRatio="none">
            <path d="M3 9c30-2.3 60-2.7 94-1" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
          </svg>
        </span> Creative <span className="relative inline-block text-primary/80">
          Powerhouse.
          <svg className="absolute -bottom-1 left-0 w-full h-2 text-primary/10" viewBox="0 0 100 12" preserveAspectRatio="none">
            <path d="M1 10c33-3.3 66-3.7 98-1" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        </span>
      </h1>
      <h3 className="text-base sm:text-xl md:text-2xl font-medium text-muted-foreground max-w-2xl mx-auto">
        NotoX is the connected workspace where documents, <br />
        infinite whiteboards, and professional design tools live as one.
      </h3>
      {isLoading && (
        <div className="w-full flex items-center justify-center">
          <Spinner size="lg" />
        </div>
      )}
      {isAuthenticated && !isLoading && (
        <Button asChild size="lg" className="px-8 py-6 text-lg rounded-full font-bold shadow-xl hover:shadow-2xl transition-all">
          <Link href="/documents">
            Enter NotoX
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </Button>
      )}
      {!isAuthenticated && !isLoading && (
        <SignInButton mode="modal">
          <Button size="lg" className="px-8 py-6 text-lg rounded-full font-bold shadow-xl hover:shadow-2xl transition-all">
            Get NotoX free
            <ArrowRight className="h-5 w-5 ml-2" />
          </Button>
        </SignInButton>
      )}
    </div>
  )
}