"use client";

import { motion } from "framer-motion";
import { X, Layout, Layers, ZapOff } from "lucide-react";

const problems = [
  {
    title: "Writing in docs, designing elsewhere",
    description: "Your text lives in a doc, your visuals in a tab. Keeping them in sync is a full-time job.",
    icon: Layout,
  },
  {
    title: "Ideas scattered across apps",
    description: "Brainstorms in Miro, scripts in Notion, posts in Canva. Finding anything takes forever.",
    icon: Layers,
  },
  {
    title: "Constant tab switching kills flow",
    description: "Every time you switch apps, you lose 20 minutes of focus. Your productivity deserves better.",
    icon: ZapOff,
  },
];

export const Problem = () => {
  return (
    <section className="py-24 px-6 md:px-12 bg-muted/30">
      <div className="max-w-5xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            Creating content shouldn’t <br className="hidden md:block" /> require 5 different tools
          </h2>
          <p className="text-muted-foreground text-lg">
            Tab switching is the #1 enemy of creative momentum.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {problems.map((problem, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-[2rem] bg-background border hover:border-primary/50 transition-colors group"
            >
              <div className="h-12 w-12 rounded-2xl bg-destructive/10 flex items-center justify-center mb-6 text-destructive group-hover:scale-110 transition-transform">
                <problem.icon className="h-6 w-6" />
              </div>
              <div className="flex items-center gap-x-2 mb-3">
                <X className="h-5 w-5 text-destructive" />
                <h3 className="font-bold text-xl">{problem.title}</h3>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                {problem.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
