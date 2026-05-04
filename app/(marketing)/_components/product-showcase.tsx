"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PenTool, Layout, Box } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  {
    id: "write",
    label: "Write",
    icon: PenTool,
    title: "Focus on the narrative",
    description: "A block-based document editor that handles your scripts, captions, and thoughts with zero friction.",
    visual: (
      <div className="w-full h-full p-8 flex flex-col gap-y-6">
        <div className="h-6 w-1/3 bg-primary/20 rounded-full" />
        <div className="space-y-4">
          <div className="h-4 w-full bg-muted rounded-md" />
          <div className="h-4 w-full bg-muted rounded-md" />
          <div className="h-4 w-[95%] bg-muted rounded-md" />
          <div className="h-4 w-2/3 bg-muted rounded-md" />
        </div>
        <div className="mt-8 flex gap-4">
           <div className="h-10 w-10 bg-primary/10 rounded-lg" />
           <div className="h-10 w-10 bg-primary/10 rounded-lg" />
           <div className="h-10 w-32 bg-primary/10 rounded-lg" />
        </div>
      </div>
    )
  },
  {
    id: "design",
    label: "Design",
    icon: Layout,
    title: "Visualize your message",
    description: "Powerful design canvas with layers, filters, and templates. Create social assets right where you write.",
    visual: (
      <div className="w-full h-full flex items-center justify-center relative p-8">
        <div className="w-64 h-80 bg-background border flex flex-col p-4 shadow-2xl rounded-lg relative z-10 rotate-2">
            <div className="w-full h-32 bg-primary/5 rounded-md border-2 border-dashed border-primary/20" />
            <div className="mt-4 space-y-2">
                <div className="h-3 w-1/2 bg-primary/20 rounded-full" />
                <div className="h-2 w-full bg-muted rounded-full" />
                <div className="h-2 w-full bg-muted rounded-full" />
            </div>
            <div className="absolute -bottom-4 -left-4 h-12 w-12 bg-primary rounded-full shadow-lg flex items-center justify-center text-white font-bold">Post</div>
        </div>
        <div className="absolute top-20 right-20 w-32 h-40 bg-muted border rounded-md shadow-lg -rotate-3 p-4 opacity-50">
             <div className="h-2 w-full bg-background rounded-full mb-2" />
             <div className="h-2 w-3/4 bg-background rounded-full" />
        </div>
      </div>
    )
  },
  {
    id: "brainstorm",
    label: "Brainstorm",
    icon: Box,
    title: "Connect the dots",
    description: "Multiplayer whiteboard for content calendars, visual research, and team feedback.",
    visual: (
      <div className="w-full h-full relative p-8 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px]">
        <div className="absolute top-1/4 left-1/4 p-4 bg-amber-100 dark:bg-amber-900/30 border-2 border-amber-500/20 shadow-lg rounded-xl flex flex-col gap-2 rotate-[-5deg]">
            <div className="h-2 w-12 bg-amber-500/20 rounded-full" />
            <div className="h-4 w-24 bg-amber-500/10 rounded-md" />
        </div>
        <div className="absolute bottom-1/3 right-1/4 p-4 bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-500/20 shadow-lg rounded-xl flex flex-col gap-2 rotate-[3deg]">
            <div className="h-2 w-12 bg-blue-500/20 rounded-full" />
            <div className="h-4 w-24 bg-blue-500/10 rounded-md" />
        </div>
        {/* Real-time cursors */}
        <div className="absolute top-1/2 right-1/4 flex gap-1 items-center bg-primary text-white text-[10px] px-2 py-1 rounded-full shadow-lg">
           <PenTool className="h-2 w-2" /> Alex
        </div>
      </div>
    )
  }
];

export const ProductShowcase = () => {
  const [activeTab, setActiveTab] = useState(tabs[0].id);

  return (
    <section className="py-24 px-6 md:px-12">
      <div className="max-w-6xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            See the power in action
          </h2>
        </motion.div>

        <div className="flex justify-center mb-12">
          <div className="flex bg-muted rounded-full p-1 border">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-x-2 px-6 py-2 rounded-full text-sm font-medium transition-all",
                  activeTab === tab.id ? "bg-background shadow-sm text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center min-h-[500px]">
          <div className="md:col-span-4 space-y-8">
            <AnimatePresence mode="wait">
              {tabs.filter(t => t.id === activeTab).map((tab) => (
                <motion.div
                  key={tab.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <h3 className="text-4xl font-bold tracking-tight">{tab.title}</h3>
                  <p className="text-xl text-muted-foreground leading-relaxed">
                    {tab.description}
                  </p>
                  <div className="flex gap-x-4 pt-4">
                     <div className="h-1 bg-primary/20 w-12 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }} 
                          animate={{ width: "100%" }} 
                          transition={{ duration: 2, repeat: Infinity }}
                          className="h-full bg-primary"
                        />
                     </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          
          <div className="md:col-span-8">
             <div className="relative rounded-[2.5rem] bg-muted/30 border border-primary/5 p-4 aspect-[4/3] overflow-hidden shadow-2xl ring-1 ring-primary/10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    transition={{ duration: 0.4 }}
                    className="w-full h-full bg-background rounded-[2rem] shadow-inner overflow-hidden border"
                  >
                    {tabs.find(t => t.id === activeTab)?.visual}
                  </motion.div>
                </AnimatePresence>
             </div>
          </div>
        </div>
      </div>
    </section>
  );
};
