import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Command,
  Download,
  ExternalLink,
  FileText,
  Heart,
  House,
  Image as ImageIcon,
  LockKeyhole,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  WifiOff,
  Zap,
  X,
} from "lucide-react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { useRef } from "react";
import { categories, getTool, tools, type ToolCategory, type ToolDefinition } from "./data/tools";
import ToolWorkspace from "./components/ToolWorkspace";

type Theme = "dark" | "light";

const TOOL_SEARCH_ALIASES: Record<string, string[]> = {
  "pdf-to-jpg": ["pdf to image", "pdf to jpeg", "convert pdf to jpg", "pdf pages to photos", "pdf image converter"],
  "pdf-to-png": ["pdf to image png", "convert pdf to png", "pdf pages to png"],
  "jpg-to-pdf": ["jpg to pdf", "jpeg to pdf", "png to pdf", "webp to pdf", "image to pdf", "photo to pdf", "pictures to pdf", "convert images to pdf"],
  "image-to-pdf": ["jpg to pdf", "jpeg to pdf", "png to pdf", "photo to pdf", "pictures to pdf"],
  "compress-pdf": ["reduce pdf size", "pdf size reducer", "shrink pdf"],
  "merge-pdf": ["combine pdf", "join pdf"],
  "split-pdf": ["extract pdf pages", "separate pdf"],
  "convert-image": ["jpg to jpeg", "jpeg to jpg", "jpg to png", "png to jpg", "jpeg to png", "png to jpeg", "jpg to webp", "webp to jpg", "jpeg converter", "webp converter", "image format converter"],
  "compress-image": ["reduce image size", "photo compressor", "jpg compressor"],
  "resize-image": ["change image dimensions", "photo resizer"],
  "word-to-pdf": ["docx to pdf", "doc to pdf", "ms word to pdf"],
  "pdf-to-word": ["pdf to docx", "pdf to doc", "convert pdf to word"],
  "excel-to-pdf": ["xlsx to pdf", "excel sheet to pdf"],
  "text-to-pdf": ["txt to pdf", "plain text to pdf"],
};

const SEARCH_STOP_WORDS = new Set(["to", "the", "a", "an", "for", "and", "of", "in", "tool", "convert", "converter"]);

function normalizeSearch(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const saved = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = saved;
    }
  }
  return row[b.length];
}

function searchMatches(tool: ToolDefinition, query: string): boolean {
  const normalized = normalizeSearch(query);
  if (!normalized) return true;
  const aliases = TOOL_SEARCH_ALIASES[tool.id] ?? [];
  const haystack = normalizeSearch([
    tool.name, tool.description, tool.category, tool.id.replace(/-/g, " "), ...aliases,
  ].join(" "));
  if (haystack.includes(normalized)) return true;
  const queryTokens = normalized.split(" ").filter((token) => !SEARCH_STOP_WORDS.has(token));
  const haystackTokens = [...new Set(haystack.split(" "))];
  if (!queryTokens.length) return false;
  return queryTokens.every((token) => haystackTokens.some((candidate) => {
    if (candidate === token || candidate.startsWith(token) || token.startsWith(candidate)) return true;
    if (token.length < 3 || candidate.length < 3) return false;
    const allowance = Math.max(token.length, candidate.length) >= 7 ? 2 : 1;
    return editDistance(token, candidate) <= allowance;
  }));
}


interface PwaInstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const readStored = <T,>(key: string, fallback: T): T => {
  try {
    const stored = localStorage.getItem(`vexakit:${key}`);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
};

function writeStored(key: string, value: unknown) {
  try {
    localStorage.setItem(`vexakit:${key}`, JSON.stringify(value));
  } catch (error) {
    console.warn(`VexaKit could not save the ${key} preference in this browser.`, error);
  }
}

function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => readStored<unknown>("theme", "dark") === "light" ? "light" : "dark");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    writeStored("theme", theme);
  }, [theme]);
  return { theme, toggleTheme: () => setTheme((value) => value === "dark" ? "light" : "dark") };
}

function useToolHistory() {
  const [favorites, setFavorites] = useState<string[]>(() => readToolIds("favorites"));
  const [recent, setRecent] = useState<string[]>(() => readToolIds("recent"));
  const toggleFavorite = (id: string) => {
    setFavorites((previous) => {
      const next = previous.includes(id) ? previous.filter((item) => item !== id) : [id, ...previous];
      writeStored("favorites", next);
      return next;
    });
  };
  const remember = (id: string) => {
    setRecent((previous) => {
      const next = [id, ...previous.filter((item) => item !== id)].slice(0, 8);
      writeStored("recent", next);
      return next;
    });
  };
  return { favorites, recent, toggleFavorite, remember };
}

function readToolIds(key: string) {
  const stored = readStored<unknown>(key, []);
  if (!Array.isArray(stored)) return [];
  return [...new Set(stored.filter((id): id is string => typeof id === "string" && Boolean(getTool(id))))].slice(0, 20);
}

function App() {
  const { theme, toggleTheme } = useTheme();
  const history = useToolHistory();
  const [menuOpen, setMenuOpen] = useState(false);
  const [compactNav, setCompactNav] = useState(false);
  const location = useLocation();
  const [offline, setOffline] = useState(() => typeof navigator !== "undefined" && !navigator.onLine);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<PwaInstallPrompt | null>(null);
  const [installHelpOpen, setInstallHelpOpen] = useState(false);
  const [installStatus, setInstallStatus] = useState("");
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const mobileMenuRef = useRef<HTMLButtonElement>(null);
  const installDialogRef = useRef<HTMLDialogElement>(null);
  const updateActivationRequested = useRef(false);

  useEffect(() => {
    if (menuOpen) mobileMenuRef.current?.focus();
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const breakpoint = window.matchMedia("(max-width: 1120px)");
    const update = () => setCompactNav(breakpoint.matches);
    update();
    breakpoint.addEventListener("change", update);
    return () => breakpoint.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const updateNetwork = () => setOffline(!navigator.onLine);
    const handleServiceWorkerMessage = (event: MessageEvent) => {
      if (event.data?.type === "VEXAKIT_OFFLINE") setOffline(true);
      if (event.data?.type === "VEXAKIT_ONLINE") setOffline(false);
    };
    const requestNetworkStatus = () => {
      navigator.serviceWorker.controller?.postMessage({ type: "VEXAKIT_GET_NETWORK_STATUS" });
    };
    const handleUpdateAvailable = () => setUpdateAvailable(true);
    const handleControllerChange = () => {
      requestNetworkStatus();
      if (updateActivationRequested.current) window.location.reload();
    };
    const displayMode = window.matchMedia("(display-mode: standalone)");
    const updateInstallState = () => {
      const appleStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
      setIsStandalone(displayMode.matches || appleStandalone);
    };
    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as PwaInstallPrompt);
    };
    const handleInstalled = () => {
      setIsStandalone(true);
      setInstallPrompt(null);
      setInstallStatus("VexaKit is installed on this device.");
    };

    setIsIOS(
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
    );
    updateInstallState();
    window.addEventListener("online", updateNetwork);
    window.addEventListener("offline", updateNetwork);
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    window.addEventListener("vexakit:updateavailable", handleUpdateAvailable);
    displayMode.addEventListener("change", updateInstallState);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("message", handleServiceWorkerMessage);
      navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);
      requestNetworkStatus();
      navigator.serviceWorker.getRegistration().then((registration) => {
        if (registration?.waiting && navigator.serviceWorker.controller) setUpdateAvailable(true);
      }).catch((error: unknown) => {
        console.warn("VexaKit could not check for a waiting update.", error);
      });
    }
    return () => {
      window.removeEventListener("online", updateNetwork);
      window.removeEventListener("offline", updateNetwork);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
      window.removeEventListener("vexakit:updateavailable", handleUpdateAvailable);
      displayMode.removeEventListener("change", updateInstallState);
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener("message", handleServiceWorkerMessage);
        navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
      }
    };
  }, []);

  useEffect(() => {
    const dialog = installDialogRef.current;
    if (!dialog) return;
    if (installHelpOpen && !dialog.open) dialog.showModal();
    if (!installHelpOpen && dialog.open) dialog.close();
  }, [installHelpOpen]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        const search = document.querySelector<HTMLInputElement>(".search-bar input");
        if (search) {
          search.focus();
          search.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    };
    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    const handleMenuEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        mobileMenuRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleMenuEscape);
    return () => document.removeEventListener("keydown", handleMenuEscape);
  }, [menuOpen]);

  useEffect(() => {
    const handleDirectionalKeys = (event: KeyboardEvent) => {
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.matches("input, textarea, select, [contenteditable='true'], [role='slider']")) return;
      const activeDialog = document.querySelector("dialog[open]");
      const focusScope: ParentNode = activeDialog ?? document;
      const candidates = Array.from(focusScope.querySelectorAll<HTMLElement>(
        "a[href], button:not(:disabled), [tabindex='0']",
      )).filter((element) => element.getClientRects().length > 0 &&
        getComputedStyle(element).visibility !== "hidden" &&
        !element.closest("[inert], [aria-hidden='true']"));
      if (!candidates.length) return;

      const current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (!current || !candidates.includes(current)) {
        if (event.key !== "ArrowDown" && event.key !== "ArrowRight") return;
        candidates[0].focus();
        event.preventDefault();
        return;
      }

      const origin = current.getBoundingClientRect();
      const centerX = origin.left + origin.width / 2;
      const centerY = origin.top + origin.height / 2;
      const direction = event.key === "ArrowRight" ? "right"
        : event.key === "ArrowLeft" ? "left"
          : event.key === "ArrowDown" ? "down" : "up";
      const next = candidates
        .filter((element) => element !== current)
        .map((element) => {
          const rect = element.getBoundingClientRect();
          const dx = rect.left + rect.width / 2 - centerX;
          const dy = rect.top + rect.height / 2 - centerY;
          const main = direction === "left" ? -dx
            : direction === "right" ? dx
              : direction === "up" ? -dy : dy;
          const cross = direction === "left" || direction === "right" ? Math.abs(dy) : Math.abs(dx);
          return { element, score: main > 0 ? main + cross * 1.5 : Number.POSITIVE_INFINITY };
        })
        .sort((a, b) => a.score - b.score)[0];
      if (!next || !Number.isFinite(next.score)) return;
      event.preventDefault();
      next.element.focus();
      next.element.scrollIntoView({ block: "nearest", inline: "nearest" });
    };
    document.addEventListener("keydown", handleDirectionalKeys);
    return () => document.removeEventListener("keydown", handleDirectionalKeys);
  }, []);

  useEffect(() => {
    const id = location.pathname.match(/^\/tools\/([^/]+)/)?.[1];
    const tool = id ? getTool(id) : undefined;
    const categoryName = location.pathname.match(/^\/category\/([^/]+)/)?.[1];
    const category = categories.find((item) => item.name.toLowerCase() === (categoryName ?? "").toLowerCase())?.name;
    const categoryTools = category ? tools.filter((item) => item.category === category).length : 0;
    const title = tool
      ? `${tool.name} — Free, private browser tool | VexaKit`
      : category
        ? `${category} tools — Free browser tools | VexaKit`
        : location.pathname.startsWith("/privacy")
          ? "Privacy | VexaKit"
          : location.pathname.startsWith("/terms")
            ? "Terms | VexaKit"
            : location.pathname === "/"
              ? "VexaKit — Your private file workspace"
              : "Page not found | VexaKit";
    const pageDescription = tool
      ? `${tool.description} Process files locally in your browser with VexaKit.`
      : category
        ? `Browse ${categoryTools} ${category.toLowerCase()} tools in VexaKit's private, browser-based workspace.`
        : "Private, browser-based tools for PDFs, images, text, code and everyday work. No account or API key required.";
    document.title = title;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) description.content = pageDescription;
    const socialTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    if (socialTitle) socialTitle.content = title;
    const socialDescription = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
    if (socialDescription) socialDescription.content = pageDescription;
  }, [location.pathname]);

  const canShowInstall = !isStandalone && (Boolean(installPrompt) || isIOS);
  const installApp = async () => {
    if (!installPrompt) {
      setInstallHelpOpen(true);
      return;
    }
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setInstallStatus(choice.outcome === "accepted" ? "VexaKit is being installed." : "Installation was cancelled.");
      setInstallPrompt(null);
    } catch (reason) {
      setInstallStatus(reason instanceof Error ? `Installation could not start: ${reason.message}` : "Installation could not start in this browser.");
    }
  };
  const activateUpdate = async () => {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration?.waiting) {
        setUpdateAvailable(false);
        return;
      }
      updateActivationRequested.current = true;
      registration.waiting.postMessage({ type: "VEXAKIT_SKIP_WAITING" });
    } catch (reason) {
      setInstallStatus(reason instanceof Error ? `Update could not be applied: ${reason.message}` : "Update could not be applied in this browser.");
    }
  };

  return (
    <>
    {offline && <div className="offline-banner" role="status"><WifiOff size={17} /><span><strong>You're offline.</strong> Cached pages and browser-based tools remain available where their resources are saved.</span></div>}
    {installStatus && !offline && <div className="install-status" role="status">{installStatus}<button onClick={() => setInstallStatus("")} aria-label="Dismiss install status"><X size={14} /></button></div>}
    <a className="skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); document.getElementById("main-content")?.focus(); }}>Skip to content</a>
    <div className="app-shell">
      {menuOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <Sidebar menuOpen={menuOpen} compactNav={compactNav} setMenuOpen={setMenuOpen} />
      <div className="main-column">
        <header className="topbar">
          <button ref={mobileMenuRef} className="icon-button mobile-menu" aria-label="Open menu" aria-controls="primary-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><Menu size={19} /></button>
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{breadcrumb(location.pathname)}</strong></div>
          <div className="top-actions">
            <Link className="top-link" to="/privacy">Privacy</Link>
            {updateAvailable && <button className="update-button" onClick={() => { void activateUpdate(); }}>Update ready · Reload</button>}
            {canShowInstall && <button className="install-button" onClick={() => { void installApp(); }}><Download size={15} /><span>Install app</span></button>}
            <button className="icon-button theme-toggle" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} onClick={toggleTheme}>
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>
        <main className="main-content" id="main-content" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<HomePage favorites={history.favorites} recent={history.recent} onFavorite={history.toggleFavorite} />} />
            <Route path="/category/:category" element={<CategoryPage favorites={history.favorites} onFavorite={history.toggleFavorite} />} />
            <Route path="/tools/:id" element={<ToolPage favorites={history.favorites} onFavorite={history.toggleFavorite} onUse={history.remember} />} />
            <Route path="/privacy" element={<InfoPage type="privacy" />} />
            <Route path="/terms" element={<InfoPage type="terms" />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </div>
    <nav className="mobile-bottom-nav" aria-label="Quick navigation">
      <NavLink end to="/" aria-label="Home"><House size={18} /><span>Home</span></NavLink>
      <NavLink to="/category/PDF" aria-label="PDF tools"><FileText size={18} /><span>PDF</span></NavLink>
      <NavLink to="/category/Images" aria-label="Image tools"><ImageIcon size={18} /><span>Images</span></NavLink>
      <button aria-controls="primary-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><Menu size={18} /><span>More</span></button>
    </nav>
    <dialog ref={installDialogRef} className="install-dialog" aria-labelledby="install-dialog-title" onCancel={() => setInstallHelpOpen(false)} onClose={() => setInstallHelpOpen(false)}>
      <div className="install-dialog-content">
        <button className="icon-button install-dialog-close" aria-label="Close installation instructions" onClick={() => setInstallHelpOpen(false)}><X size={17} /></button>
        <span className="eyebrow">INSTALL VEXAKIT</span>
        <h2 id="install-dialog-title">Add VexaKit to your Home Screen</h2>
        <p>On iPhone or iPad, open this page in Safari, then:</p>
        <ol>
          <li>Tap Safari's <strong>Share</strong> button.</li>
          <li>Choose <strong>Add to Home Screen</strong>.</li>
          <li>Tap <strong>Add</strong> to confirm.</li>
        </ol>
        <p className="install-dialog-note">Installation options depend on your browser and iOS/iPadOS version. VexaKit does not install through this button; Safari completes the steps.</p>
        <button className="primary-button" onClick={() => setInstallHelpOpen(false)}>Got it</button>
      </div>
    </dialog>
    </>
  );
}

function breadcrumb(path: string) {
  if (path === "/") return "Dashboard";
  if (path.startsWith("/tools/")) return getTool(path.split("/")[2])?.name ?? "Tool";
  if (path.startsWith("/category/")) return path.split("/")[2];
  if (path === "/privacy") return "Privacy";
  if (path === "/terms") return "Terms";
  return "Not found";
}

function Brand() {
  return <Link className="brand" to="/" aria-label="VexaKit home">
    <span className="brand-mark"><Sparkles size={21} strokeWidth={2.2} /></span>
    <span className="brand-name">vexa<span>kit</span><small>YOUR PRIVATE WORKSPACE</small></span>
  </Link>;
}

function Sidebar({ menuOpen, compactNav, setMenuOpen }: { menuOpen: boolean; compactNav: boolean; setMenuOpen: (open: boolean) => void }) {
  const sidebarRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (compactNav && !menuOpen) sidebarRef.current?.setAttribute("inert", "");
    else sidebarRef.current?.removeAttribute("inert");
  }, [compactNav, menuOpen]);
  return <aside ref={sidebarRef} id="primary-navigation" className={`sidebar ${menuOpen ? "sidebar-open" : ""}`} aria-label="Primary navigation" aria-hidden={compactNav && !menuOpen}>
    <div className="sidebar-top"><Brand /><button className="icon-button sidebar-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}><X size={19} /></button></div>
    <div className="sidebar-label">YOUR SPACE</div>
    <NavLink end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} to="/"><span className="nav-glyph">⌂</span>Dashboard</NavLink>
    <div className="sidebar-label category-label">TOOL LIBRARY</div>
    <nav className="category-nav" aria-label="Tool categories">
      {categories.map((category) => {
        const Icon = category.icon;
        return <NavLink key={category.name} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} to={`/category/${category.name}`}>
          <Icon size={17} strokeWidth={1.8} />{category.name}<span className="nav-count">{tools.filter((tool) => tool.category === category.name).length}</span>
        </NavLink>;
      })}
    </nav>
    <div className="sidebar-bottom">
      <div className="privacy-card">
        <div className="privacy-card-title"><ShieldCheck size={17} /><strong>Private by design</strong><span className="online-dot" /></div>
        <p>Files are processed in this browser. Nothing is sent to a processing server.</p>
        <Link to="/privacy">How privacy works <ArrowRight size={13} /></Link>
      </div>
      <div className="sidebar-foot"><span>VEXAKIT · 2026</span><span>NO ACCOUNT · NO API</span></div>
    </div>
  </aside>;
}

function ToolCard({ tool, favorite, onFavorite, compact = false }: {
  tool: ToolDefinition;
  favorite: boolean;
  onFavorite: (id: string) => void;
  compact?: boolean;
}) {
  const Icon = tool.icon;
  return <article className={`tool-card ${compact ? "tool-card-compact" : ""}`}>
    <Link className="tool-card-link" to={`/tools/${tool.id}`} aria-label={`Open ${tool.name}`}>
      <span className="tool-card-icon"><Icon size={20} strokeWidth={1.8} /></span>
      <span className="tool-card-arrow"><ArrowUpRight /></span>
      <h3>{tool.name}</h3>
      <p>{tool.description}</p>
      <span className="tool-card-category">{tool.category}</span>
    </Link>
    <button className={`favorite-button ${favorite ? "is-favorite" : ""}`} aria-label={favorite ? `Remove ${tool.name} from favorites` : `Save ${tool.name}`} onClick={() => onFavorite(tool.id)}>
      <Heart size={16} fill={favorite ? "currentColor" : "none"} />
    </button>
  </article>;
}

function ArrowUpRight() {
  return <ArrowRight size={16} className="arrow-diagonal" />;
}

function HomePage({ favorites, recent, onFavorite }: {
  favorites: string[];
  recent: string[];
  onFavorite: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeCategory, setActiveCategory] = useState<ToolCategory | "All">("All");
  const navigate = useNavigate();
  const visible = useMemo(() => tools.filter((tool) => {
    const matchesCategory = Boolean(query.trim()) || activeCategory === "All" || tool.category === activeCategory;
    return matchesCategory && searchMatches(tool, query);
  }), [activeCategory, query]);
  const suggestions = useMemo(() => {
    const normalizedQuery = normalizeSearch(query);
    if (!normalizedQuery) return [];
    const entries = tools.flatMap((tool) => [
      { label: tool.name, id: tool.id, category: tool.category },
      ...(TOOL_SEARCH_ALIASES[tool.id] ?? []).map((label) => ({ label: label.replace(/\b\w/g, (letter) => letter.toUpperCase()), id: tool.id, category: tool.category })),
    ]);
    const queryTokens = normalizedQuery.split(" ");
    return entries
      .filter((entry) => {
        const label = normalizeSearch(entry.label);
        const labelTokens = label.split(" ");
        return label.startsWith(normalizedQuery) || queryTokens.every((token, index) => labelTokens[index]?.startsWith(token));
      })
      .filter((entry, index, all) => all.findIndex((candidate) => candidate.id === entry.id && normalizeSearch(candidate.label) === normalizeSearch(entry.label)) === index)
      .slice(0, 8);
  }, [query]);

  const recentTools = recent.map((id) => getTool(id)).filter((tool): tool is ToolDefinition => Boolean(tool)).slice(0, 4);
  const favoriteTools = favorites.map((id) => getTool(id)).filter((tool): tool is ToolDefinition => Boolean(tool)).slice(0, 4);

  return <div className="page-enter">
    <section className="hero-panel">
      <div className="hero-copy">
        <div className="eyebrow"><span className="pulse-dot" /> YOUR FILES, YOUR DEVICE <span className="eyebrow-rule" /></div>
        <h1>All your file tools.<br /><em>One powerful workspace.</em></h1>
        <p>Convert, edit and organize files with useful tools that work right in your browser. Private, straightforward, and free to use.</p>
        <button className="primary-button hero-button" onClick={() => document.getElementById("tool-library")?.scrollIntoView({ behavior: "smooth" })}>Explore tools <ArrowRight size={16} /></button>
        <div className="hero-trust"><span><Check size={14} /> No sign-up</span><span><Check size={14} /> No API keys</span><span><Check size={14} /> Local processing</span></div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="orbit orbit-one" /><div className="orbit orbit-two" />
        <div className="hero-file hero-file-back"><FileText size={28} /><span>PDF</span></div>
        <div className="hero-file hero-file-front"><Sparkles size={30} /><span>READY</span></div>
        <span className="hero-float float-one">PRIVATE <ShieldCheck size={13} /></span>
        <span className="hero-float float-two">ON DEVICE <Zap size={13} /></span>
      </div>
    </section>

    <section className={`search-bar${searchFocused && suggestions.length ? " search-bar-open" : ""}`} aria-label="Search tools">
      <Search size={20} />
      <input
        value={query}
        onFocus={() => setSearchFocused(true)}
        onBlur={() => window.setTimeout(() => setSearchFocused(false), 140)}
        onChange={(event) => { setQuery(event.target.value); setActiveCategory("All"); }}
        onKeyDown={(event) => {
          if (event.key === "Escape") setSearchFocused(false);
          if (event.key === "Enter" && visible[0]) { setSearchFocused(false); navigate(`/tools/${visible[0].id}`); }
        }}
        placeholder="Search tools… e.g. PDF to JPG, JPG to PDF"
        aria-label="Search tools by name or task"
        aria-autocomplete="list"
        aria-expanded={Boolean(searchFocused && suggestions.length)}
      />
      <span className="search-key"><Command size={12} /> K</span>
      {searchFocused && suggestions.length > 0 && <div className="search-suggestions" role="listbox" aria-label="Matching tools">
        {suggestions.map((suggestion) => <button key={`${suggestion.id}-${suggestion.label}`} type="button" role="option" className="search-suggestion" onMouseDown={(event) => event.preventDefault()} onClick={() => { setQuery(suggestion.label); setSearchFocused(false); navigate(`/tools/${suggestion.id}`); }}>
          <span className="suggestion-name">{suggestion.label}</span><span className="suggestion-category">{suggestion.category}</span>
        </button>)}
      </div>}
    </section>

    <section className="stat-grid" aria-label="Workspace facts">
      <div className="stat-card"><span className="stat-visual green"><ShieldCheck size={18} /></span><div><strong>{tools.length} tools</strong><small>BROWSER-BASED UTILITIES</small></div></div>
      <div className="stat-card"><span className="stat-visual blue"><Zap size={18} /></span><div><strong>On-device</strong><small>FILE PROCESSING</small></div></div>
      <div className="stat-card"><span className="stat-visual violet"><LockKeyhole size={18} /></span><div><strong>No account</strong><small>NO API KEY REQUIRED</small></div></div>
      <div className="stat-card stat-note"><span className="online-dot" /><div><strong>Ready when you are</strong><small>FILES STAY IN YOUR BROWSER</small></div></div>
    </section>

    {!query && favoriteTools.length > 0 && <ToolShelf title="Your saved tools" caption="QUICK ACCESS" items={favoriteTools} favorites={favorites} onFavorite={onFavorite} />}
    {!query && recentTools.length > 0 && <ToolShelf title="Pick up where you left off" caption="RECENTLY USED" items={recentTools} favorites={favorites} onFavorite={onFavorite} />}

    <section id="tool-library" className="tool-library">
      <div className="section-heading">
        <div><span className="eyebrow">THE TOOLKIT</span><h2>{query ? "Search results" : "Find your next move"}<span className="heading-period">.</span></h2><p>Purpose-built tools, with the work happening on your device.</p></div>
        <span className="result-count">{visible.length} {visible.length === 1 ? "tool" : "tools"}</span>
      </div>
      <div className="category-pills">
        <button className={activeCategory === "All" ? "selected" : ""} onClick={() => setActiveCategory("All")}>All tools <span>{tools.length}</span></button>
        {categories.map((category) => <button key={category.name} className={activeCategory === category.name ? "selected" : ""} onClick={() => setActiveCategory(category.name)}>{category.name}</button>)}
      </div>
      {visible.length ? <div className="tool-grid">{visible.map((tool) => <ToolCard key={tool.id} tool={tool} favorite={favorites.includes(tool.id)} onFavorite={onFavorite} />)}</div> : <EmptyState query={query} clear={() => { setQuery(""); setActiveCategory("All"); }} />}
    </section>

    <section className="why-section">
      <div><span className="eyebrow">MADE FOR YOUR FLOW</span><h2>Useful tools.<br /><em>Less compromise.</em></h2></div>
      <div className="why-grid"><WhyItem icon={ShieldCheck} title="Private by default" copy="Selected files are processed by your browser, not uploaded to a VexaKit server." /><WhyItem icon={Sparkles} title="Only what works" copy="We include tools that can actually do the job in a browser and explain limitations." /><WhyItem icon={Zap} title="No account needed" copy="Open a tool and get started. No sign-up flow, API key, or paid processing service." /></div>
    </section>

    <section className="how-section">
      <div className="section-heading"><div><span className="eyebrow">SIMPLE BY DESIGN</span><h2>Three steps. That's it<span className="heading-period">.</span></h2></div></div>
      <div className="how-steps"><div><b>01</b><strong>Choose a tool</strong><span>Search or browse the curated library.</span></div><div><b>02</b><strong>Add your file</strong><span>Preview it and choose the settings you need.</span></div><div><b>03</b><strong>Process & download</strong><span>The browser creates a real result on your device.</span></div></div>
    </section>

    <section className="faq-section">
      <div className="section-heading"><div><span className="eyebrow">GOOD TO KNOW</span><h2>Frequently asked<span className="heading-period">.</span></h2></div></div>
      <div className="faq-list">
        <details><summary>Are my files uploaded anywhere?<ChevronDown size={16} /></summary><p>No. File operations run in your browser. The site does not provide an upload server or external processing API.</p></details>
        <details><summary>Why are some tools not included?<ChevronDown size={16} /></summary><p>We include tools that can produce genuine browser-side results. OCR, Office document layout conversion, and advanced video transcoding are omitted rather than presented as working when they are not.</p></details>
        <details><summary>Will every file format work on every device?<ChevronDown size={16} /></summary><p>No. Supported image, audio and video codecs depend on your browser. If a format cannot be decoded, the tool reports an error instead of creating a fake result.</p></details>
      </div>
    </section>

    <Footer />
  </div>;
}

function ToolShelf({ title, caption, items, favorites, onFavorite }: {
  title: string;
  caption: string;
  items: ToolDefinition[];
  favorites: string[];
  onFavorite: (id: string) => void;
}) {
  return <section className="tool-shelf"><div className="section-heading shelf-heading"><div><span className="eyebrow">{caption}</span><h2>{title}<span className="heading-period">.</span></h2></div><span className="shelf-hint">SAVED ON THIS DEVICE</span></div><div className="tool-grid shelf-grid">{items.map((tool) => <ToolCard key={tool.id} tool={tool} favorite={favorites.includes(tool.id)} onFavorite={onFavorite} compact />)}</div></section>;
}

function WhyItem({ icon: Icon, title, copy }: { icon: typeof ShieldCheck; title: string; copy: string }) {
  return <article className="why-card"><span><Icon size={19} /></span><h3>{title}</h3><p>{copy}</p></article>;
}

function CategoryPage({ favorites, onFavorite }: { favorites: string[]; onFavorite: (id: string) => void }) {
  const { category = "" } = useParams();
  const decoded = decodeURIComponent(category) as ToolCategory;
  const known = categories.some((item) => item.name.toLowerCase() === decoded.toLowerCase());
  const selected = known ? categories.find((item) => item.name.toLowerCase() === decoded.toLowerCase())?.name : undefined;
  const items = tools.filter((tool) => tool.category === selected);
  if (!selected) return <NotFound />;
  const Icon = categories.find((item) => item.name === selected)!.icon;
  return <div className="page-enter listing-page">
    <div className="back-link"><Link to="/"><ArrowLeft size={15} /> All tools</Link></div>
    <div className="listing-title"><span className="large-category-icon"><Icon size={24} /></span><div><span className="eyebrow">TOOL CATEGORY</span><h1>{selected} tools<span className="heading-period">.</span></h1><p>{items.length} curated tools. Choose one to open its dedicated workspace.</p></div></div>
    <div className="tool-grid">{items.map((tool) => <ToolCard key={tool.id} tool={tool} favorite={favorites.includes(tool.id)} onFavorite={onFavorite} />)}</div>
    <Footer />
  </div>;
}

function ToolPage({ favorites, onFavorite, onUse }: {
  favorites: string[];
  onFavorite: (id: string) => void;
  onUse: (id: string) => void;
}) {
  const { id = "" } = useParams();
  const tool = getTool(id);
  const navigate = useNavigate();
  const related = tools.filter((item) => item.category === tool?.category && item.id !== id).slice(0, 4);
  useEffect(() => {
    if (tool) onUse(tool.id);
  }, [tool?.id]);
  if (!tool) return <NotFound />;
  const Icon = tool.icon;

  return <div className="tool-page page-enter">
    <div className="back-link"><button onClick={() => navigate(-1)}><ArrowLeft size={15} /> Back to tools</button><span> / {tool.category}</span></div>
    <div className="tool-title-row">
      <span className="large-category-icon"><Icon size={25} /></span>
      <div className="tool-title-copy"><span className="eyebrow">{tool.category.toUpperCase()} WORKSPACE</span><h1>{tool.name}<span className="heading-period">.</span></h1><p>{tool.description}</p></div>
      <button className={`save-tool ${favorites.includes(tool.id) ? "is-favorite" : ""}`} onClick={() => onFavorite(tool.id)} aria-label={favorites.includes(tool.id) ? "Remove from saved tools" : "Save tool"}><Heart size={17} fill={favorites.includes(tool.id) ? "currentColor" : "none"} /><span>{favorites.includes(tool.id) ? "Saved" : "Save"}</span></button>
    </div>
    <ToolWorkspace tool={tool} />
    <div className="privacy-callout"><ShieldCheck size={17} /><div><strong>Processed in your browser</strong><p>Your file is read and transformed locally on this device. It is not sent to an external processing server.</p></div><Link to="/privacy" aria-label="Read the privacy policy"><ExternalLink size={15} /></Link></div>
    {related.length > 0 && <section className="related-section"><div className="section-heading"><div><span className="eyebrow">KEEP YOUR FLOW</span><h2>Related tools<span className="heading-period">.</span></h2></div><Link className="browse-link" to={`/category/${tool.category}`}>Browse {tool.category} <ArrowRight size={14} /></Link></div><div className="tool-grid related-grid">{related.map((item) => <ToolCard key={item.id} tool={item} favorite={favorites.includes(item.id)} onFavorite={onFavorite} compact />)}</div></section>}
    <Footer />
  </div>;
}

function InfoPage({ type }: { type: "privacy" | "terms" }) {
  const privacy = type === "privacy";
  return <div className="info-page page-enter">
    <div className="back-link"><Link to="/"><ArrowLeft size={15} /> Back to VexaKit</Link></div>
    <article className="info-card">
      <span className="eyebrow">VEXAKIT · INFORMATION</span>
      <h1>{privacy ? "Privacy policy" : "Terms of use"}<span className="heading-period">.</span></h1>
      {privacy ? <>
        <p>VexaKit does not require an account. File-processing tools in this website use browser APIs and open-source JavaScript packages to process selected files on your device. VexaKit does not operate a file-upload or cloud-processing service.</p>
        <h2>Files and local storage</h2><p>Files you select are read into your browser memory for the chosen operation. They are not uploaded to VexaKit. Results are created locally and remain yours to download. Theme, saved tools and recent tool names may be stored in this browser's local storage; file contents are not saved there.</p>
        <h2>Third-party requests</h2><p>Core tool processing does not call external APIs. Dependencies used for processing are bundled with the website. Your website host may receive standard connection data when you load the site. No analytics, advertising, authentication, or paid API service is configured.</p>
        <h2>Browser limitations</h2><p>Very large files can use significant memory. Some formats or encrypted documents may not be supported by your browser. We show an error rather than claiming an unsupported conversion succeeded.</p>
      </> : <>
        <p>Use VexaKit lawfully and responsibly. You are responsible for the files and content you choose to process, and for ensuring that you have the right to use them.</p>
        <h2>Availability and results</h2><p>Tools run in the browser and depend on your device and browser capabilities. Results may differ from professional desktop software, especially for complex documents and media. Keep a copy of important originals.</p>
        <h2>Acceptable use</h2><p>Do not use the website to violate applicable laws, infringe others' rights, or interfere with the website or its users.</p>
        <h2>Changes</h2><p>Tools may be updated, changed, or removed. The website is provided without a guarantee of uninterrupted availability or compatibility with every device.</p>
      </>}
      <p className="updated-note">Last updated: December 2026</p>
    </article>
    <Footer />
  </div>;
}

function EmptyState({ query, clear }: { query: string; clear: () => void }) {
  return <div className="empty-state"><Search size={25} /><h3>No matching tools</h3><p>{query ? "Try another search phrase or clear your filters." : "Choose another category to see tools."}</p><button className="secondary-button" onClick={clear}>Clear search</button></div>;
}

function NotFound() {
  return <div className="not-found"><span className="eyebrow">PAGE NOT FOUND</span><h1>This tool isn't here<span className="heading-period">.</span></h1><p>The page may have moved, or that tool is not included in this browser-only build.</p><Link className="primary-button" to="/">Back to dashboard <ArrowRight size={16} /></Link></div>;
}

function Footer() {
  return <footer className="footer"><Link className="footer-brand" to="/"><span>V</span> vexakit<span className="heading-period">.</span></Link><span>Make room for the work that matters.</span><div><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><span>LOCAL-FIRST · ALWAYS</span></div></footer>;
}

export default App;
