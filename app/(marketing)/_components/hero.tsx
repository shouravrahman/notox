"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play } from "lucide-react";

export const Hero = () => {
  return (
    <div className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <div className="text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-5xl md:text-7xl font-bold tracking-tight sm:text-8xl mb-6 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent"
          >
            From idea to post — <br className="hidden md:block" /> all in one place
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-6 text-xl leading-8 text-muted-foreground max-w-2xl mx-auto"
          >
            Plan, write, and design your content without switching between tools. Built for creators who value flow over friction.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-10 flex items-center justify-center gap-x-6"
          >
            <Button size="lg" className="px-8 py-6 text-lg rounded-full shadow-lg hover:shadow-xl transition-all group">
              Start creating for free
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button variant="outline" size="lg" className="px-8 py-6 text-lg rounded-full group">
              <Play className="mr-2 h-4 w-4 fill-current group-hover:scale-110 transition-transform" />
              Watch demo
            </Button>
          </motion.div>
        </div>

        {/* UI Mock Composite */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-16 relative mx-auto max-w-5xl"
        >
          <div className="relative rounded-3xl overflow-hidden border bg-background/50 backdrop-blur-xl shadow-2xl aspect-[16/10] md:aspect-[21/9]">
            {/* Background Grid (Board) */}
            <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.1] bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px]" />
            
            <div className="absolute inset-0 flex">
              {/* Left: Doc Editor */}
              <div className="flex-1 border-r bg-background/40 p-6 md:p-10 flex flex-col gap-y-4">
                <div className="h-4 w-32 bg-primary/20 rounded-full" />
                <div className="h-8 w-64 bg-primary/10 rounded-lg" />
                <div className="space-y-3 mt-4">
                  <div className="h-3 w-full bg-muted rounded-full" />
                  <div className="h-3 w-[90%] bg-muted rounded-full" />
                  <div className="h-3 w-[95%] bg-muted rounded-full" />
                  <div className="h-3 w-[70%] bg-muted rounded-full" />
                </div>
                <div className="mt-8 flex gap-3">
                  <div className="h-8 w-8 rounded-md bg-muted" />
                  <div className="h-8 w-8 rounded-md bg-muted" />
                  <div className="h-8 w-32 rounded-md bg-muted" />
                </div>
              </div>

              {/* Right: Design Canvas */}
              <div className="flex-1 bg-muted/20 p-6 md:p-10 flex items-center justify-center relative overflow-hidden">
                <div className="w-full aspect-square max-w-[280px] bg-background rounded-xl shadow-2xl border flex flex-col p-4 relative z-10">
                  <div className="w-full h-32 bg-primary/5 rounded-lg border-2 border-dashed border-primary/20 flex items-center justify-center">
                    <div className="h-10 w-10 text-primary/30">🎨</div>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="h-3 w-20 bg-primary/10 rounded-full" />
                    <div className="h-2 w-full bg-muted rounded-full" />
                    <div className="h-2 w-3/4 bg-muted rounded-full" />
                  </div>
                   {/* Design Floating Elements */}
                  <div className="absolute -top-4 -right-4 h-12 w-12 bg-primary rounded-full shadow-lg flex items-center justify-center text-white text-xs animate-bounce font-bold">Post</div>
                </div>
                
                {/* Floating toolbars/layers */}
                <div className="absolute top-10 right-10 w-24 h-48 bg-background/80 backdrop-blur border rounded-lg shadow-lg flex flex-col p-3 gap-y-3">
                   <div className="h-2 w-12 bg-muted rounded-full" />
                   {[1,2,3,4].map(i => <div key={i} className="h-6 w-full rounded bg-muted/40" />)}
                </div>
              </div>
            </div>
          </div>
          
          {/* Decorative gradients */}
          <div className="absolute -top-16 -left-16 w-64 h-64 bg-primary/20 blur-[120px] rounded-full -z-10" />
          <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-primary/10 blur-[120px] rounded-full -z-10" />
        </motion.div>
      </div>
    </div>
  );
};
