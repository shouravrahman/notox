"use client";

import { motion } from "framer-motion";
import { PenLine, Palette, Lightbulb } from "lucide-react";

const pillars = [
  {
    title: "Write content",
    description: "A distraction-free editor that handles scripts, blog posts, and captions with ease.",
    icon: PenLine,
    color: "bg-blue-500/10 text-blue-500",
  },
  {
    title: "Design visuals",
    description: "Create stunning carousels, thumbnails, and graphics right next to your text.",
    icon: Palette,
    color: "bg-purple-500/10 text-purple-500",
  },
  {
    title: "Brainstorm ideas",
    description: "Map out your content calendar and visual boards on an infinite whiteboard.",
    icon: Lightbulb,
    color: "bg-amber-500/10 text-amber-500",
  },
];

export const Solution = () => {
  return (
    <section className="py-24 px-6 md:px-12 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <span className="text-primary font-bold tracking-widest uppercase text-sm mb-4 block">The Solution</span>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-6 underline decoration-primary/20 underline-offset-4">
            One workspace. One flow.
          </h2>
          <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
            NotoX combines the power of document writing, graphic design, and brainstorming into a single fluid experience.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {pillars.map((pillar, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: i === 0 ? -20 : i === 2 ? 20 : 0, y: 20 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center text-center group"
            >
              <div className={`h-20 w-20 rounded-3xl ${pillar.color} flex items-center justify-center mb-8 shadow-inner group-hover:rotate-6 transition-transform duration-500`}>
                <pillar.icon className="h-10 w-10" />
              </div>
              <h3 className="text-2xl font-bold mb-4">{pillar.title}</h3>
              <p className="text-muted-foreground leading-relaxed text-lg">
                {pillar.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
