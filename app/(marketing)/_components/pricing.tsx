"use client";

import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const plans = [
  {
    name: "Free",
    price: "$0",
    description: "Perfect for exploring the unified workflow.",
    features: [
      "Notion-style editor",
      "Basic design tools",
      "Solo whiteboard",
      "5GB storage",
    ],
    cta: "Start for free",
    popular: false,
  },
  {
    name: "Pro",
    price: "$10",
    period: "/mo",
    description: "For serious creators who need the full power.",
    features: [
      "Everything in Free",
      "Advanced design filters",
      "Unlimited whiteboards",
      "100GB storage",
      "Priority export",
      "Multiplayer collab",
    ],
    cta: "Go Pro now",
    popular: true,
  },
];

export const Pricing = () => {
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
            Simple, transparent pricing
          </h2>
          <p className="text-muted-foreground text-lg">
            Choose the plan that fits your creation pace.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`p-10 rounded-[2.5rem] bg-background border-2 flex flex-col justify-between relative shadow-sm hover:shadow-xl transition-all ${plan.popular ? "border-primary pt-14" : "border-primary/5"}`}
            >
              {plan.popular && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-xs font-bold tracking-widest uppercase">
                  Most Popular
                </div>
              )}
              <div>
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-x-1 mb-6">
                  <span className="text-5xl font-black tracking-tighter">{plan.price}</span>
                  {plan.period && <span className="text-muted-foreground font-medium">{plan.period}</span>}
                </div>
                <p className="text-muted-foreground mb-8">
                  {plan.description}
                </p>
                <div className="space-y-4 mb-10">
                  {plan.features.map((feature, j) => (
                    <div key={j} className="flex items-center gap-x-3">
                      <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center">
                        <Check className="h-3 w-3 text-primary" />
                      </div>
                      <span className="text-sm font-medium">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
              <Button 
                variant={plan.popular ? "default" : "outline"} 
                size="lg" 
                className={`w-full rounded-full py-6 font-bold group ${plan.popular ? "shadow-lg shadow-primary/20" : ""}`}
              >
                {plan.cta}
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
