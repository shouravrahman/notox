"use client";

import { 
  Dialog, 
  DialogContent, 
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { useOnboarding } from "@/hooks/use-onboarding";
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  Layout, 
  Presentation,
  CheckCircle2,
  Rocket
} from "lucide-react";
import { useState } from "react";

const steps = [
  {
    title: "Welcome to NotoX",
    description: "The all-in-one workspace for your creative and professional needs.",
    icon: Rocket,
    color: "text-blue-500",
    features: ["Unified Interface", "Real-time Collaboration", "Infinite Scaling"]
  },
  {
    title: "Write & Organize",
    description: "Use our block-based editor to write beautiful documents, wikis, and notes.",
    icon: FileText,
    color: "text-blue-500",
    features: ["Slash Commands", "Rich Text", "Cover Images"]
  },
  {
    title: "Brainstorm & Map",
    description: "Collaborative whiteboards for infinite visual thinking and planning.",
    icon: Presentation,
    color: "text-purple-500",
    features: ["Sticky Notes", "Flowcharts", "Infinite Canvas"]
  },
  {
    title: "Design & Create",
    description: "Professional design workspace for graphics, layouts, and presentations.",
    icon: Layout,
    color: "text-pink-500",
    features: ["Fabric.js Engine", "Rich Toolset", "Asset Library"]
  }
];

export const OnboardingModal = () => {
  const onboarding = useOnboarding();
  const [step, setStep] = useState(0);

  const onNext = () => {
    if (step === steps.length - 1) {
      onboarding.onClose();
      return;
    }
    setStep((prev) => prev + 1);
  };

  const onPrev = () => {
    setStep((prev) => Math.max(0, prev - 1));
  };

  const currentStep = steps[step];

  return (
    <Dialog open={onboarding.isOpen} onOpenChange={onboarding.onClose}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden rounded-3xl border-none shadow-2xl">
        <div className="flex h-[400px]">
          {/* Left panel with visual highlight */}
          <div className={`w-1/3 p-8 flex flex-col items-center justify-center bg-gradient-to-br ${step === 0 ? 'from-blue-600 to-purple-600' : 'from-muted to-muted/50'}`}>
            <currentStep.icon className={`h-24 w-24 ${step === 0 ? 'text-white' : currentStep.color} drop-shadow-xl`} />
          </div>
          
          {/* Right panel with content */}
          <div className="w-2/3 p-10 flex flex-col justify-between bg-background">
            <div className="space-y-6">
              <div className="space-y-2">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-bold">
                    {currentStep.title}
                  </DialogTitle>
                  <DialogDescription className="text-lg">
                    {currentStep.description}
                  </DialogDescription>
                </DialogHeader>
              </div>

              <div className="space-y-3">
                {currentStep.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-x-3 text-sm">
                    <CheckCircle2 className={`h-5 w-5 ${currentStep.color}`} />
                    <span className="font-medium text-muted-foreground">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-8 border-t">
              <div className="flex gap-x-1">
                {steps.map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-6 bg-primary' : 'w-1.5 bg-muted'}`}
                  />
                ))}
              </div>
              <div className="flex gap-x-2">
                {step > 0 && (
                  <Button variant="ghost" onClick={onPrev}>
                    Back
                  </Button>
                )}
                <Button onClick={onNext} className="rounded-full px-6">
                  {step === steps.length - 1 ? "Get Started" : "Next"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
