"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { 
  PlusCircle, 
  Presentation, 
  Layout, 
  MessageSquare, 
  Share2, 
  Palette, 
  LayoutDashboard,
  ArrowRight,
  TrendingUp,
  FileImage,
  Sparkles,
  FileIcon,
  Search,
  MoreVertical,
  Settings
} from "lucide-react";

import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";

import { api } from "@/convex/_generated/api";
import { useTemplateModal } from "@/hooks/use-template-modal";
import { useOnboarding } from "@/hooks/use-onboarding";
import { useCreateDesign } from "@/hooks/use-create-design";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/empty-state";
import { DocumentCard } from "../../_components/document-card";
import { motion, AnimatePresence } from "framer-motion";
import { Id } from "@/convex/_generated/dataModel";

const DocumentsPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const typeFilter = searchParams.get("type");
  
  const { user } = useUser();
  const create = useMutation(api.documents.create);
  const [isCreating, setIsCreating] = useState(false);

  const onCreate = async (type: string = "text", title?: string) => {
    setIsCreating(true);
    
    const defaultTitle = title || (type === "text" ? "Untitled Note" : type === "board" ? "Untitled Board" : "Untitled Design");
    
    const promise = create({ 
      title: defaultTitle,
      type: type
    })
      .then((documentId) => {
        router.push(`/documents/${documentId}`);
      })
      .finally(() => setIsCreating(false));

    toast.promise(promise, {
      loading: `Creating ${title || type}...`,
      success: `${title || type} created!`,
      error: `Failed to create ${title || type}.`
    });
  };

  const templateModal = useTemplateModal();
  const onboarding = useOnboarding();
  const createDesign = useCreateDesign();

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem("notox-onboarding-seen");
    if (!hasSeenOnboarding) {
      onboarding.onOpen();
      localStorage.setItem("notox-onboarding-seen", "true");
    }
  }, [onboarding]);

  const filteredDocuments = useQuery(api.documents.getCollection, {
    type: typeFilter || undefined
  });

  // If we have a filter, show the Collection View
  if (typeFilter) {
    return (
      <div className="h-full bg-background overflow-y-auto px-4 md:px-10 py-10">
        <div className="max-w-[90rem] mx-auto space-y-10">
          
          {/* Unifed Premium Header for Filtered Views */}
          <div className="relative overflow-hidden rounded-[2rem] bg-secondary/20 border border-input/10 p-6 md:p-8">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-20 -mt-20" />
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-1 text-center md:text-left">
                 <h1 className="text-3xl font-bold tracking-tight capitalize">
                   My {typeFilter === "text" ? "Content" : typeFilter === "canvas" ? "Designs" : "Boards"}
                 </h1>
                 <p className="text-muted-foreground/60 text-sm">
                   Browse and manage your {typeFilter} collections.
                 </p>
              </div>
              <Button 
                onClick={() => onCreate(typeFilter)}
                className="h-11 px-6 rounded-xl font-bold shadow-lg shadow-primary/5 active:scale-95 transition-all"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                New {typeFilter === "text" ? "Doc" : typeFilter === "canvas" ? "Design" : "Board"}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredDocuments === undefined ? (
              [1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="h-[280px] rounded-[2rem] bg-secondary/40 animate-pulse border border-input/20" />
              ))
            ) : filteredDocuments.length === 0 ? (
              <div className="col-span-full py-20">
                <EmptyState 
                  title="No items found"
                  description={`You haven't created any ${typeFilter} yet. Start fresh with a blank board or a template.`}
                  buttonText={`Create a ${typeFilter}`}
                  onClick={() => onCreate(typeFilter)}
                />
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                {filteredDocuments.map((doc) => (
                  <DocumentCard
                    key={doc._id}
                    id={doc._id}
                    title={doc.title}
                    type={doc.type as "text" | "board" | "canvas"}
                    createdAt={doc._creationTime}
                    icon={doc.icon}
                  />
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Default Hub View
  return ( 
    <div className="h-full bg-background overflow-y-auto px-4 md:px-10 py-10">
      <div className="max-w-[90rem] mx-auto space-y-16">
        
        {/* Premium Hero Header - Deep Integrated */}
        <div className="relative overflow-hidden rounded-[3rem] bg-gradient-to-br from-secondary/40 to-secondary/10 dark:from-secondary/20 dark:to-background border border-input/10 p-10 md:p-16">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -mr-40 -mt-40 opacity-50" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] -ml-20 -mb-20 opacity-30" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-16">
            <div className="flex-1 space-y-8 text-center md:text-left">
              <div className="inline-flex items-center gap-x-2.5 px-4 py-1.5 rounded-full bg-background/80 backdrop-blur-md border border-input/20 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/80 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-primary animate-pulse" />
                DASHBOARD OVERVIEW
              </div>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">
                Good morning,<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/60 to-primary/30 italic font-black">{user?.firstName}</span>
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground/40 max-w-xl leading-relaxed font-medium">
                Welcome to your NotoX hybrid workspace. Jump back into your projects or start something new.
              </p>
            </div>
            <div className="relative h-72 w-72 md:h-96 md:w-96 shrink-0 select-none group">
               <div className="absolute inset-0 bg-primary/10 rounded-full blur-3xl scale-90 group-hover:scale-105 transition-transform duration-700 opacity-50" />
               <Image
                src="/documents.png"
                fill
                alt="Workspace"
                className="dark:hidden object-contain relative z-10 drop-shadow-2xl"
              />
              <Image
                src="/documents-dark.png"
                fill
                alt="Workspace"
                className="hidden dark:block object-contain relative z-10 drop-shadow-[0_20px_50px_rgba(255,255,255,0.05)]"
              />
            </div>
          </div>
        </div>

        {/* Dashboard Sections */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-16">
          
          {/* Main Content: Collections (3/4) */}
          <div className="xl:col-span-3 space-y-12">
            <div className="flex items-center justify-between px-4">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold tracking-tight">Browse Workspace</h2>
                <p className="text-sm text-muted-foreground/50">Manage your documents, designs, and boards.</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: "Content & Notes",
                  description: "Rich-text docs, notes and wikis",
                  icon: FileIcon,
                  type: "text",
                  color: "bg-blue-500/10 text-blue-500",
                  href: "/documents?type=text"
                },
                {
                  title: "Graphic Designs",
                  description: "Professional social & print assets",
                  icon: Palette,
                  type: "canvas",
                  color: "bg-purple-500/10 text-purple-500",
                  href: "/documents?type=canvas"
                },
                {
                  title: "Whiteboards",
                  description: "Infinite canvas & diagrams",
                  icon: LayoutDashboard,
                  type: "board",
                  color: "bg-emerald-500/10 text-emerald-500",
                  href: "/documents?type=board"
                }
              ].map((collection) => (
                <div
                  key={collection.title}
                  onClick={() => router.push(collection.href)}
                  className="group relative overflow-hidden p-8 rounded-[2.5rem] border border-input/40 bg-background/50 hover:bg-accent/30 hover:border-primary/20 cursor-pointer transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1"
                >
                  <div className={cn("h-16 w-16 rounded-3xl flex items-center justify-center mb-6 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3", collection.color)}>
                    <collection.icon className="h-8 w-8" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-xl tracking-tight leading-tight">
                      {collection.title}
                    </h3>
                    <p className="text-sm text-muted-foreground/60 leading-relaxed">
                      {collection.description}
                    </p>
                  </div>
                  <div className="absolute bottom-6 right-8 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0">
                    <ArrowRight className="h-5 w-5 text-primary" />
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Actions / Creation Hub Hub - Reimagined */}
            <div className="pt-8">
              <div 
                className="relative group cursor-pointer overflow-hidden rounded-[3rem] p-1 border border-primary/10 transition-all hover:border-primary/30"
                onClick={createDesign.onOpen}
              >
                {/* Background Magic */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/5 to-background transition-opacity group-hover:opacity-80" />
                <div className="absolute -bottom-1/2 -right-1/4 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px] group-hover:bg-primary/10 transition-colors" />
                
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-10 p-12 bg-background/40 backdrop-blur-3xl rounded-[2.8rem]">
                  <div className="h-24 w-24 rounded-3xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/10 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-2xl shadow-primary/20">
                    <Sparkles className="h-10 w-10 text-primary" />
                  </div>
                  <div className="flex-1 text-center md:text-left space-y-4">
                    <h3 className="text-3xl font-black tracking-tight leading-tight">Ready to create something magic?</h3>
                    <p className="text-lg text-muted-foreground/60 leading-relaxed font-medium max-w-xl">
                      Enter the NotoX Creation Hub to browse 500+ premium templates or start your next masterpiece from scratch.
                    </p>
                    <div className="pt-2">
                       <Button className="h-14 px-10 rounded-2xl font-black text-lg bg-primary text-primary-foreground hover:opacity-90 shadow-2xl shadow-primary/20 active:scale-95 transition-all">
                        Enter Creation Hub
                        <ArrowRight className="h-5 w-5 ml-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar: Primary Actions (1/4) */}
          <div className="space-y-12">
            <div className="space-y-8">
              <h2 className="text-xl font-bold tracking-tight px-2 uppercase tracking-widest text-muted-foreground/40 text-[10px] font-black">QUICK START</h2>
              <div className="grid grid-cols-1 gap-4">
                {[
                  { label: "New Draft", icon: PlusCircle, type: "text", desc: "Start writing..." },
                  { label: "New Design", icon: Palette, type: "canvas", desc: "Social, print, etc." },
                  { label: "New Board", icon: LayoutDashboard, type: "board", desc: "Diagrams, notes." },
                ].map((action) => (
                  <Button 
                    key={action.label}
                    onClick={() => onCreate(action.type)}
                    variant="ghost"
                    className="h-auto py-6 rounded-3xl border border-transparent bg-secondary/30 dark:bg-secondary/10 px-6 flex justify-start items-center gap-x-5 hover:bg-accent hover:border-input/50 group transition-all"
                  >
                    <div className="h-10 w-10 rounded-xl bg-background flex items-center justify-center border border-input/20 group-hover:scale-110 transition-transform">
                      <action.icon className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </div>
                    <div className="text-left">
                      <span className="block font-bold text-base leading-tight">{action.label}</span>
                      <span className="block text-[10px] text-muted-foreground/50 font-medium uppercase tracking-wider">{action.desc}</span>
                    </div>
                  </Button>
                ))}
              </div>
            </div>

            {/* Featured Highlight - Striking Reimagined */}
            <div 
              className="relative overflow-hidden bg-secondary/30 dark:bg-secondary/10 rounded-[3rem] p-10 space-y-10 border border-input/10 group cursor-pointer hover:border-primary/20 transition-all shadow-sm shadow-primary/5"
              onClick={() => onCreate("canvas", "Instagram Carousel")}
            >
               {/* Accent Glow */}
               <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-primary/20 rounded-full blur-[60px] group-hover:bg-primary/30 transition-colors" />
               <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16" />
               
               <div className="relative z-10 space-y-8">
                <div className="inline-flex items-center gap-x-2.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/10 text-primary font-black text-[9px] uppercase tracking-widest">
                  <TrendingUp className="h-3 w-3" />
                  <span>TRENDING NOW</span>
                </div>
                <div className="space-y-4">
                  <h4 className="font-black text-3xl leading-[1.1]">Instagram <br /> Carousel Builder</h4>
                  <p className="text-sm text-muted-foreground/60 leading-relaxed font-medium">
                    Optimized for high-engagement social carousels with smart layouts and auto-sequencing.
                  </p>
                </div>
                <div className="pt-2 flex items-center gap-x-4">
                  <div className="h-12 w-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center group-hover:scale-110 transition-transform shadow-xl shadow-primary/20">
                    <ArrowRight className="h-6 w-6" />
                  </div>
                  <span className="text-sm font-black uppercase tracking-widest text-primary opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0 transition-all">TRY IT NOW</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default DocumentsPage;