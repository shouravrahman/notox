"use client";

import { motion } from "framer-motion";
import { Globe, Camera, MessageSquare, Briefcase } from "lucide-react";

const useCases = [
  {
    title: "LinkedIn Carousels",
    description: "Write your value-packed content and design the carousel slides in one unified flow.",
    icon: Globe,
    color: "bg-[#0A66C2]/10 text-[#0A66C2]",
  },
  {
    title: "Instagram Visuals",
    description: "Plan your aesthetic and create high-conversion posts without leaving your content calendar.",
    icon: Camera,
    color: "bg-[#E4405F]/10 text-[#E4405F]",
  },
  {
    title: "Twitter/X Threads",
    description: "Draft your viral threads and generate matching visual snippets to stop the scroll.",
    icon: MessageSquare,
    color: "bg-black/10 dark:bg-white/10 text-black dark:text-white",
  },
  {
    title: "Agency Workflows",
    description: "Collaborate with clients on brainstorms, scripts, and drafts in a single shared space.",
    icon: Briefcase,
    color: "bg-emerald-500/10 text-emerald-500",
  },
];

export const UseCases = () => {
  return (
    <section className="py-24 px-6 md:px-12 bg-muted/30">
      <div className="max-w-6xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-left mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            Built for the modern creator
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Whether you're building a personal brand or running an agency, NotoX adapts to your workflow.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {useCases.map((useCase, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-[2.5rem] bg-background border flex flex-col justify-between hover:shadow-xl transition-all group"
            >
              <div>
                <div className={`h-12 w-12 rounded-2xl ${useCase.color} flex items-center justify-center mb-6`}>
                   <useCase.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold mb-4">{useCase.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {useCase.description}
                </p>
              </div>
              <div className="mt-10 pt-6 border-t border-primary/5">
                <span className="text-xs font-bold uppercase tracking-widest text-primary opacity-0 group-hover:opacity-100 transition-opacity">View workflow →</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
