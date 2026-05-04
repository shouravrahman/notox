"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

const benefits = [
  "Create content 2x faster by eliminating app-switching",
  "Stay organized effortlessly with everything in one place",
  "Keep everything connected—docs, designs, and brainstorms",
  "Build a repeatable creation system that scales with you",
  "Focus on creativity, not on managing your tool stack",
  "Collaborate seamlessly with your team or clients",
];

export const Benefits = () => {
  return (
    <section className="py-24 px-6 md:px-12 bg-primary text-primary-foreground relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-white/5 skew-x-[-20deg] translate-x-1/2 pointer-events-none" />
      
      <div className="max-w-6xl mx-auto relative z-10 flex flex-col md:flex-row gap-16 items-center">
        <div className="flex-1">
          <motion.h2 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-6xl font-black tracking-tighter mb-8 leading-[1.1]"
          >
            Sell results, <br /> not just features
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-primary-foreground/80 text-xl font-medium max-w-md"
          >
            NotoX is designed to amplify your creative output by removing the friction of a fragmented workflow.
          </motion.p>
        </div>

        <div className="flex-1 grid grid-cols-1 gap-y-6">
          {benefits.map((benefit, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex items-start gap-x-4 bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10"
            >
              <div className="mt-1">
                 <CheckCircle2 className="h-6 w-6 text-primary-foreground" />
              </div>
              <p className="text-lg font-bold">{benefit}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
