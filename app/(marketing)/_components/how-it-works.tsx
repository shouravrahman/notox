"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles, FileText, Palette, Send } from "lucide-react";

const steps = [
  {
    title: "1. Start with an idea",
    description: "Drop notes on a whiteboard or start a fresh document.",
    icon: Sparkles,
  },
  {
    title: "2. Write your content",
    description: "Flesh out your script or post in our Notion-style editor.",
    icon: FileText,
  },
  {
    title: "3. Design instantly",
    description: "Transform your text into a visual masterpiece in one click.",
    icon: Palette,
  },
  {
    title: "4. Export & Publish",
    description: "Get your content post-ready and live in seconds.",
    icon: Send,
  },
];

export const HowItWorks = () => {
  return (
    <section className="py-24 px-6 md:px-12 bg-background relative overflow-hidden">
      <div className="max-w-6xl mx-auto relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            How it works
          </h2>
          <p className="text-muted-foreground mt-4 text-lg">
            A seamless bridge from thought to published post.
          </p>
        </motion.div>

        <div className="relative grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8">
          {/* Connecting Line (Desktop) */}
          <div className="hidden md:block absolute top-1/4 left-0 w-full h-[2px] bg-gradient-to-r from-primary/10 via-primary/40 to-primary/10 -z-10" />

          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="flex flex-col items-center text-center group"
            >
              <div className="h-16 w-16 md:h-20 md:w-20 rounded-full bg-background border-2 border-primary/20 flex items-center justify-center mb-8 relative bg-white dark:bg-black group-hover:border-primary transition-colors duration-500 shadow-xl">
                <step.icon className="h-8 w-8 text-primary" />
                {i < steps.length - 1 && (
                  <div className="md:hidden absolute -bottom-10 left-1/2 -translate-x-1/2 text-primary/30">
                     <ArrowRight className="rotate-90 h-6 w-6" />
                  </div>
                )}
              </div>
              <h3 className="text-xl font-bold mb-3">{step.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {step.description}
              </p>
              
              {/* Mini UI Visual (Visual per step hint) */}
              <div className="mt-8 w-full h-24 bg-muted/40 rounded-xl border border-dashed border-primary/10 group-hover:border-primary/30 transition-colors relative overflow-hidden flex items-center justify-center opacity-60 group-hover:opacity-100">
                  {i === 0 && <div className="p-2 bg-background rounded-md shadow-sm border border-primary/10 text-[8px] font-mono">idea_board.v1</div>}
                  {i === 1 && <div className="space-y-1 w-1/2">
                    <div className="h-1 w-full bg-primary/20 rounded" />
                    <div className="h-1 w-[80%] bg-primary/10 rounded" />
                  </div>}
                  {i === 2 && <div className="h-12 w-12 bg-primary rounded-full blur-[20px] absolute" />}
                  {i === 3 && <div className="flex gap-1 text-primary"><Send className="h-4 w-4" /><div className="h-1 w-8 bg-primary/20 rounded self-center" /></div>}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
