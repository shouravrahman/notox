"use client";

import { 
  FileEdit, 
  Waves, 
  Boxes,
  CheckCircle2,
  Sparkles
} from "lucide-react";

export const Features = () => {
  return (
    <div className="max-w-6xl w-full py-24 px-6 md:px-12">
      <div className="text-left mb-24 space-y-6">
        <h2 className="text-4xl sm:text-6xl font-bold tracking-tighter max-w-4xl leading-[1.1]">
          The Power of Three. <br />
          <span className="relative inline-block">
            Unified in One.
            <svg className="absolute -bottom-2 left-0 w-full h-4 text-primary/10" viewBox="0 0 100 12" preserveAspectRatio="none">
              <path d="M0 10c30-3 60-3 100 0" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
            </svg>
          </span>
        </h2>
        <p className="text-muted-foreground text-xl md:text-2xl max-w-3xl font-medium">
          Ditch the tab-switching. NotoX blends your entire creative stack into a single, seamless experience.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-[28rem]">
        {/* Notion - Large Bento Item */}
        <div className="md:col-span-8 group relative p-10 rounded-[2.5rem] border bg-background/50 backdrop-blur-sm hover:bg-muted/30 transition-all duration-700 overflow-hidden flex flex-col justify-between items-start">
          <div className="space-y-6 relative z-10 text-left items-start flex flex-col">
            <div className="h-14 w-14 rounded-2xl border border-primary/10 flex items-center justify-center bg-background shadow-sm group-hover:scale-110 transition-transform duration-500">
              <FileEdit className="h-7 w-7 text-primary/70" />
            </div>
            <div className="space-y-4">
              <h3 className="text-3xl md:text-4xl font-bold tracking-tight text-left">
                Notion Power
              </h3>
              <p className="text-muted-foreground text-lg md:text-xl leading-relaxed max-w-md text-left">
                Documents are just the beginning. Build wikis, databases, and project plans with an editor that feels like magic.
              </p>
            </div>
          </div>
          
          <div className="relative z-10 pt-10 border-t border-primary/5 flex items-center gap-x-4">
            <div className="flex items-center gap-x-3 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground/60 text-left">
              <CheckCircle2 className="h-4 w-4" />
              Advanced Editor
            </div>
          </div>

          <div className="absolute -right-20 -bottom-20 h-80 w-80 bg-primary/5 blur-[120px] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
        </div>

        {/* Miro - Small Bento Item */}
        <div className="md:col-span-4 group relative p-10 rounded-[2.5rem] border bg-background/50 backdrop-blur-sm hover:bg-muted/30 transition-all duration-700 overflow-hidden flex flex-col justify-between items-start">
          <div className="space-y-6 relative z-10 text-left items-start flex flex-col">
            <div className="h-14 w-14 rounded-2xl border border-primary/10 flex items-center justify-center bg-background shadow-sm group-hover:rotate-12 transition-transform duration-500">
              <Waves className="h-7 w-7 text-primary/70" />
            </div>
            <div className="space-y-4">
              <h3 className="text-3xl font-bold tracking-tight text-left">
                Miro Flow
              </h3>
              <p className="text-muted-foreground text-lg leading-relaxed text-left">
                Infinite canvas for visual thinking and team brainstorming.
              </p>
            </div>
          </div>
          
          <div className="relative z-10 pt-6 border-t border-primary/5">
             <div className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/40 text-left">
               Whiteboard Engine
             </div>
          </div>

          <div className="absolute -right-10 -bottom-10 h-40 w-40 bg-primary/5 blur-[80px] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
        </div>

        {/* Canva - Medium Bento Item (Row 2) */}
        <div className="md:col-span-4 group relative p-10 rounded-[2.5rem] border bg-background/50 backdrop-blur-sm hover:bg-muted/30 transition-all duration-700 overflow-hidden flex flex-col justify-between items-start">
          <div className="space-y-6 relative z-10 text-left items-start flex flex-col">
            <div className="h-14 w-14 rounded-2xl border border-primary/10 flex items-center justify-center bg-background shadow-sm group-hover:-rotate-12 transition-transform duration-500">
              <Boxes className="h-7 w-7 text-primary/70" />
            </div>
            <div className="space-y-4">
              <h3 className="text-3xl font-bold tracking-tight text-left">
                Canva Vision
              </h3>
              <p className="text-muted-foreground text-lg leading-relaxed text-left">
                Design assets and layouts without ever leaving your document.
              </p>
            </div>
          </div>
          
          <div className="relative z-10 pt-6 border-t border-primary/5">
             <div className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/40 text-left">
               Design Tooling
             </div>
          </div>
        </div>

        {/* Unified Hub - Large Bento Item (Row 2) */}
        <div className="md:col-span-8 group relative p-10 rounded-[2.5rem] border bg-primary text-primary-foreground transition-all duration-700 overflow-hidden flex flex-col justify-between items-start">
           <div className="space-y-8 relative z-10 text-left items-start flex flex-col">
             <Sparkles className="h-12 w-12 opacity-50" />
             <div className="space-y-4">
               <h3 className="text-4xl md:text-5xl font-bold tracking-tighter text-left">
                 Everything, Unified.
               </h3>
               <p className="text-primary-foreground/70 text-xl font-medium max-w-xl text-left">
                 No more context switching. NotoX is the first true "everything app" for designers, writers, and thinkers.
               </p>
             </div>
           </div>
           
           <div className="relative z-10 flex items-center gap-x-3 text-sm font-bold uppercase tracking-widest mt-12 text-left">
             <div className="h-2 w-2 rounded-full bg-primary-foreground animate-pulse" />
             Live Collaboration Active
           </div>

           <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
        </div>
      </div>
    </div>
  );
};



