"use client";

import {
  ChevronsLeft,
  MenuIcon,
  Plus,
  PlusCircle,
  Search,
  Settings,
  Trash,
  FileIcon,
  Import,
  LayoutTemplate,
  Presentation,
  Palette,
  ShieldCheck,
  Home,
  FileText,
  ChevronRight,
} from "lucide-react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "usehooks-ts";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { BlockNoteEditor } from "@blocknote/core";

import { cn } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useSearch } from "@/hooks/use-search";
import { useSettings } from "@/hooks/use-settings";
import { useTemplateModal } from "@/hooks/use-template-modal";
import { useAdmin } from "@/hooks/use-admin";
import { useCreateDesign } from "@/hooks/use-create-design";
import { ModeToggle } from "@/components/mode-toggle";

import { UserItem } from "./user-item";
import { Item } from "./item";
import { DocumentList } from "./document-list";
import { TrashBox } from "./trash-box";
import { Navbar } from "./navbar";

export const Navigation = ({ children }: { children?: React.ReactNode }) => {
  const router = useRouter();
  const settings = useSettings();
  const templateModal = useTemplateModal();
  const createDesign = useCreateDesign();
  const search = useSearch();
  const params = useParams();
  const pathname = usePathname();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const create = useMutation(api.documents.create);
  const update = useMutation(api.documents.update);
  const recentDocuments = useQuery(api.documents.getSearch, {});
  const { isAdmin } = useAdmin();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const isResizingRef = useRef(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const navbarRef = useRef<HTMLDivElement>(null);
  const [isCollapsed, setIsCollapsed] = useState(isMobile);
  const [isResetting, setIsResetting] = useState(false);

  const handleMouseDown = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    event.preventDefault();
    event.stopPropagation();

    isResizingRef.current = true;
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleMouseMove = (event: MouseEvent) => {
    if (!isResizingRef.current) return;
    let newWidth = event.clientX;

    if (newWidth < 240) newWidth = 240;
    if (newWidth > 480) newWidth = 480;

    if (sidebarRef.current && navbarRef.current) {
      sidebarRef.current.style.width = `${newWidth}px`;
      navbarRef.current.style.setProperty("left", `${newWidth}px`);
      navbarRef.current.style.setProperty("width", `calc(100% - ${newWidth}px)`);
    }
  };

  const handleMouseUp = () => {
    isResizingRef.current = false;
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
  };

  const resetWidth = () => {
    if (sidebarRef.current && navbarRef.current) {
      setIsCollapsed(false);
      setIsResetting(true);

      sidebarRef.current.style.width = isMobile ? "100%" : "240px";
      navbarRef.current.style.setProperty(
        "width",
        isMobile ? "0" : "calc(100% - 240px)"
      );
      navbarRef.current.style.setProperty(
        "left",
        isMobile ? "100%" : "240px"
      );
      setTimeout(() => setIsResetting(false), 300);
    }
  };

  const collapse = () => {
    if (sidebarRef.current && navbarRef.current) {
      setIsCollapsed(true);
      setIsResetting(true);

      sidebarRef.current.style.width = isMobile ? "0" : "64px";
      navbarRef.current.style.setProperty("width", isMobile ? "100%" : "calc(100% - 64px)");
      navbarRef.current.style.setProperty("left", isMobile ? "0" : "64px");
      setTimeout(() => setIsResetting(false), 300);
    }
  }

  // Collapse on mobile automatically
  useEffect(() => {
    if (isMobile) setIsCollapsed(true);
    else setIsCollapsed(false);
  }, [isMobile]);

  useEffect(() => {
    if (isMobile) setIsCollapsed(true);
  }, [pathname, isMobile]);

  // Ctrl/Cmd+B shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "b" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsCollapsed((v) => !v);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  // Ctrl/Cmd+N shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "n" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        const promise = create({ title: "Untitled" })
          .then((documentId) => router.push(`/documents/${documentId}`));
        toast.promise(promise, {
          loading: "Creating a new note...",
          success: "New note created!",
          error: "Failed to create a new note."
        });
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [create, router]);

  const handleCreate = (type: string = "text", title?: string) => {
    const defaultTitle = title || (type === "text" ? "Untitled Note" : type === "board" ? "Untitled Board" : "Untitled Design");
    const promise = create({ title: defaultTitle, type })
      .then((documentId) => router.push(`/documents/${documentId}`));
    toast.promise(promise, {
      loading: `Creating a new ${type}...`,
      success: `New ${type} created!`,
      error: `Failed to create a new ${type}.`
    });
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const tempEditor = BlockNoteEditor.create();
      const blocks = await tempEditor.tryParseMarkdownToBlocks(text);
      const promise = create({
        title: file.name.replace(/\.md$/, ""),
        content: JSON.stringify(blocks),
      }).then((documentId) => router.push(`/documents/${documentId}`));
      toast.promise(promise, {
        loading: "Importing document...",
        success: "Document imported successfully!",
        error: "Failed to import document.",
      });
    } catch (error) {
      toast.error("Failed to parse markdown file.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <>
      <div className="h-full flex flex-row w-full">
        {/* ── Sidebar ── */}
        {!isMobile && (
          <aside
            ref={sidebarRef}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const sourceId = e.dataTransfer.getData("documentId") as Id<"documents">;
              if (sourceId) update({ id: sourceId, parentDocument: undefined });
            }}
            className={cn(
              "h-full flex-shrink-0 bg-secondary/80 backdrop-blur-xl flex flex-col z-[99] print:hidden border-r border-input/10 shadow-[4px_0_24px_rgba(0,0,0,0.02)] transition-all overflow-hidden relative group/sidebar",
              isResetting && "duration-300 ease-in-out",
              isMobile ? "w-0" : "w-60",
              isCollapsed && "w-16 items-center"
            )}
          >
            {/* Scrollable content */}
            <div className={cn(
              "flex-1 overflow-y-auto overflow-x-hidden pb-10 scroll-smooth scrollbar-hide w-full",
              isCollapsed && "flex flex-col items-center"
            )}>
              {/* Top bar: avatar + toggle */}
              <div className={cn(
                "flex items-center pt-2 pb-1 px-2",
                isCollapsed ? "flex-col gap-y-2 px-0" : "justify-between pr-2"
              )}>
                <div className={cn("flex-1 min-w-0", isCollapsed && "flex justify-center")}>
                  <UserItem isCollapsed={isCollapsed} />
                </div>
                {!isCollapsed && (
                  <div className="flex items-center gap-x-1 shrink-0">
                    <ModeToggle />
                    <button
                      onClick={collapse}
                      className="h-6 w-6 rounded-sm flex items-center justify-center text-muted-foreground hover:bg-neutral-300 dark:hover:bg-neutral-600 transition"
                      aria-label="Collapse sidebar"
                    >
                      <ChevronsLeft className="h-4 w-4" />
                    </button>
                  </div>
                )}
                {isCollapsed && (
                  <button
                    onClick={resetWidth}
                    className="h-7 w-7 rounded-sm flex items-center justify-center text-muted-foreground hover:bg-neutral-300 dark:hover:bg-neutral-600 transition"
                    aria-label="Expand sidebar"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Create button */}
              <div className={cn(
                "px-3 py-2",
                isCollapsed && "px-0 flex justify-center w-full"
              )}>
                <Button
                  onClick={createDesign.onOpen}
                  variant="default"
                  size={isCollapsed ? "icon" : "default"}
                  className={cn(
                    "bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm",
                    isCollapsed
                      ? "h-11 w-11 rounded-[14px] p-0"
                      : "w-full justify-start gap-x-2"
                  )}
                >
                  <PlusCircle className={cn("h-4 w-4 shrink-0", isCollapsed && "h-5 w-5")} />
                  {!isCollapsed && <span>Create a design</span>}
                </Button>
              </div>

              {/* Quick actions */}
              <div className={cn("space-y-0.5 mt-1", isCollapsed && "w-full flex flex-col items-center px-1")}>
                <Item isCollapsed={isCollapsed} label="Home" icon={Home} onClick={() => router.push("/documents")} />
                <Item isCollapsed={isCollapsed} label="Search" icon={Search} isSearch onClick={search.onOpen} />
                <Item isCollapsed={isCollapsed} label="Settings" icon={Settings} onClick={settings.onOpen} />
                <Item isCollapsed={isCollapsed} label="Templates" icon={LayoutTemplate} onClick={templateModal.onOpen} />
                {isAdmin && (
                  <Item isCollapsed={isCollapsed} label="Admin Panel" icon={ShieldCheck} onClick={() => router.push("/admin")} />
                )}
              </div>

              {/* Main Navigation */}
              {!isCollapsed && (
                <div className="mt-5 px-2">
                  <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider px-4 mb-2">
                    Main Navigation
                  </p>
                  <Item
                    label="Home"
                    icon={Home}
                    active={!params.type && !params.documentId}
                    onClick={() => { router.push("/documents"); router.refresh(); }}
                  />
                  <Item label="Content" icon={FileText} active={params.type === "text"} onClick={() => router.push("/documents?type=text")} />
                  <Item label="Designs" icon={Palette} active={params.type === "canvas"} onClick={() => router.push("/documents?type=canvas")} />
                  <Item label="Boards" icon={Presentation} active={params.type === "board"} onClick={() => router.push("/documents?type=board")} />
                </div>
              )}
              {isCollapsed && (
                <div className="mt-4 w-full px-1 space-y-0.5 flex flex-col items-center">
                  <Item isCollapsed label="Home" icon={Home} active={!params.type && !params.documentId} onClick={() => { router.push("/documents"); router.refresh(); }} />
                  <Item isCollapsed label="Content" icon={FileText} active={params.type === "text"} onClick={() => router.push("/documents?type=text")} />
                  <Item isCollapsed label="Designs" icon={Palette} active={params.type === "canvas"} onClick={() => router.push("/documents?type=canvas")} />
                  <Item isCollapsed label="Boards" icon={Presentation} active={params.type === "board"} onClick={() => router.push("/documents?type=board")} />
                </div>
              )}

              {/* My Workspace — only in expanded mode */}
              {!isCollapsed && (
                <div className="mt-5 px-2">
                  <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider px-2 mb-2">
                    My Workspace
                  </p>
                  <DocumentList />
                  <Item onClick={() => handleCreate("text")} icon={Plus} label="Add a page" />
                  <Item onClick={() => fileInputRef.current?.click()} label="Import (.md)" icon={Import} />
                  <Popover>
                    <PopoverTrigger className="w-full">
                      <Item label="Trash" icon={Trash} />
                    </PopoverTrigger>
                    <PopoverContent className="p-0 w-72" side="right">
                      <TrashBox />
                    </PopoverContent>
                  </Popover>
                </div>
              )}

              {/* Recent — only in expanded mode */}
              {!isCollapsed && (
                <div className="mt-6 px-2">
                  <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider px-2 mb-2">
                    Recent
                  </p>
                  {recentDocuments?.slice(0, 3).map((doc) => (
                    <Item
                      key={doc._id}
                      onClick={() => router.push(`/documents/${doc._id}`)}
                      icon={FileIcon}
                      documentIcon={doc.icon}
                      label={doc.title}
                    />
                  ))}
                </div>
              )}
            </div>
            {!isCollapsed && !isMobile && (
              <div
                onMouseDown={handleMouseDown}
                onDoubleClick={resetWidth}
                className="opacity-0 group-hover/sidebar:opacity-100 transition cursor-ew-resize absolute h-full w-1 bg-primary/10 right-0 top-0 active:opacity-100 z-[100]"
              />
            )}
          </aside>
        )}

        {/* ── Main content ── */}
        <div ref={navbarRef} className={cn(
          "flex flex-col flex-1 h-full overflow-hidden transition-all",
          isResetting && "duration-300 ease-in-out",
          isMobile ? "left-0 w-full" : "w-[calc(100%-240px)] left-60"
        )}>
          <div className="w-full">
            {!!params.documentId ? (
              <Navbar
                isCollapsed={isCollapsed || isMobile}
                onResetWidth={() => setIsCollapsed(false)}
              />
            ) : (
              <nav className="bg-transparent px-3 py-4 w-full">
                {isMobile && (
                  <MenuIcon
                    tabIndex={0}
                    aria-label="Open sidebar overlay"
                    onClick={() => setIsCollapsed(false)}
                    role="button"
                    className="h-6 w-6 text-muted-foreground shrink-0"
                  />
                )}
              </nav>
            )}
          </div>
          <div className="flex-1 overflow-hidden relative">
            {children}
          </div>
        </div>
      </div>

      {/* Mobile overlay */}
      {isMobile && !isCollapsed && (
        <aside className="fixed inset-y-0 left-0 z-[999999] w-72 bg-secondary h-full flex flex-col shadow-2xl overflow-y-auto">
          <div onClick={() => setIsCollapsed(true)} role="button" aria-label="Collapse sidebar" className="h-6 w-6 text-muted-foreground rounded-sm hover:bg-neutral-300 dark:hover:bg-neutral-600 absolute top-3 right-2 transition">
            <ChevronsLeft className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="pt-8">
            <UserItem />
            <Item label="Search" icon={Search} isSearch onClick={search.onOpen} />
            <Item label="Settings" icon={Settings} onClick={settings.onOpen} />
            <Item label="Templates" icon={LayoutTemplate} onClick={templateModal.onOpen} />
            <div className="mt-4 px-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase px-2 mb-2">Documents</p>
              <DocumentList />
              <Item onClick={() => handleCreate("text")} icon={Plus} label="Add a page" />
            </div>
          </div>
        </aside>
      )}
      {isMobile && !isCollapsed && (
        <div className="fixed inset-0 bg-black/50 z-[999998]" onClick={() => setIsCollapsed(true)} />
      )}

      <input type="file" accept=".md" ref={fileInputRef} style={{ display: "none" }} onChange={handleImport} />
    </>
  );
};