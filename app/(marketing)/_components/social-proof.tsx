"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const testimonials = [
  {
    quote: "This replaced 3 tools for me. I used to jump between Notion, Canva, and Miro. Now it's all in NotoX.",
    author: "Sarah J.",
    role: "Content Strategist",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
  },
  {
    quote: "The transition from writing a script to designing the carousel is seamless. My workflow has never been faster.",
    author: "Mark T.",
    role: "Founder, Creative Agency",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
  },
  {
    quote: "Finally, a tool that understands how creators actually work. It's the everything-app I've been waiting for.",
    author: "Elena R.",
    role: "Independent Creator",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop",
  },
];

export const SocialProof = () => {
  return (
    <section className="py-24 px-6 md:px-12 bg-background">
      <div className="max-w-6xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            Trusted by creators who deliver
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-[2rem] bg-muted/30 border border-primary/5 flex flex-col justify-between hover:bg-muted/50 transition-colors"
            >
              <div>
                <Quote className="h-8 w-8 text-primary/20 mb-6" />
                <p className="text-xl font-medium leading-relaxed italic mb-8">
                  "{t.quote}"
                </p>
              </div>
              <div className="flex items-center gap-x-4">
                <Avatar className="h-12 w-12 border-2 border-primary/10">
                  <AvatarImage src={t.image} alt={t.author} />
                  <AvatarFallback>{t.author[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-bold">{t.author}</p>
                  <p className="text-sm text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
