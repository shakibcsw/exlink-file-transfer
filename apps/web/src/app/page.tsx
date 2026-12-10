"use client"

import * as React from "react"
import { useTheme } from "@/components/theme-provider"
import { Logo } from "@/components/logo"
import { Button } from "@repo/ui/components/button"
import { Badge } from "@repo/ui/components/badge"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@repo/ui/components/accordion"
import { Icon } from "@iconify/react"

import {
  Laptop,
  Smartphone,
  Share2,
  Wifi,
  ShieldCheck,
  Cpu,
  Layers,
  Download,
  RefreshCw,
  HardDrive,
  Sun,
  Moon,
  ExternalLink,
} from "lucide-react"

export default function LandingPage() {
  const { resolvedTheme, setTheme } = useTheme()
  const [year, setYear] = React.useState(2026)

  React.useEffect(() => {
    setYear(new Date().getFullYear())
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground antialiased transition-colors duration-300">
      {/* Banner */}
      <div className="flex items-center justify-center gap-2 border-b border-primary/20 bg-primary/10 px-4 py-2 text-center text-xs font-medium text-primary">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75"></span>
          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary"></span>
        </span>
        ExLink Server active in Local Subnet: listening on TCP 3030 &amp; UDP
        41234
      </div>

      {/* Header Navigation */}
      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Logo size={36} fillColor="var(--primary)" />
            <div>
              <span className="bg-gradient-to-r from-foreground via-primary to-primary/80 bg-clip-text font-heading text-lg font-bold tracking-tight text-transparent">
                ExLink
              </span>
              <span className="ml-1.5 rounded-full border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                v1.2.0
              </span>
            </div>
          </div>

          {/* Smooth Scroll Navigation Links */}
          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <a
              href="#features"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Core Features
            </a>
            <a
              href="/web"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Web Transfer
            </a>
            <a
              href="/download"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Downloads
            </a>
            <a
              href="#technical"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Troubleshooting
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
              aria-label="Toggle theme"
              className="rounded-full shadow-xs"
            >
              <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
            </Button>

            <Button
              className="bg-primary font-semibold text-primary-foreground shadow-xs hover:bg-primary/90"
              asChild
            >
              <a href="/web">Web Transfer</a>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-20 pb-16 md:pt-32 md:pb-28">
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] bg-[size:14px_24px]"></div>
          <div className="absolute top-0 right-1/4 -z-10 h-[300px] w-[300px] rounded-full bg-primary/10 blur-[100px]" />
          <div className="absolute bottom-10 left-1/4 -z-10 h-[250px] w-[250px] rounded-full bg-violet-500/5 blur-[80px]" />

          <div className="container mx-auto max-w-4xl px-4 text-center">
            <Badge
              variant="outline"
              className="mb-4 rounded-full border-primary/30 bg-primary/5 px-3 py-1 text-primary"
            >
              ⚡ Ultra-fast LAN file transfer, no internet required
            </Badge>
            <h1 className="mb-6 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
              Blazing Fast File Transfers.
              <span className="block bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                Right on your Local Subnet.
              </span>
            </h1>
            <p className="mx-auto mb-8 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg md:text-xl">
              ExLink coordinate transfers between Windows, macOS, Linux, and
              Mobile nodes directly on your Wi-Fi or LAN. Pure speed, maximum
              privacy, and absolute control.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                size="lg"
                className="h-12 rounded-lg bg-primary px-8 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/10 transition-transform hover:bg-primary/95 active:scale-95"
                asChild
              >
                <a href="/web">Launch Web Transfer</a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 rounded-lg px-8 text-base"
                asChild
              >
                <a href="/download">Download App Client</a>
              </Button>
            </div>

            <div className="mt-12 flex flex-wrap justify-center gap-6 font-mono text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Wifi className="h-4 w-4 text-primary" /> Direct Wi-Fi 6 Speed
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-500" /> E2E Local
                Storage Only
              </span>
              <span className="flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-indigo-400" /> Chunk Buffered I/O
              </span>
            </div>
          </div>
        </section>

        {/* Core Product Features Section */}
        <section
          id="features"
          className="relative overflow-hidden border-t border-b bg-muted/20 py-20 md:py-28"
        >
          <div className="container mx-auto max-w-6xl px-4">
            <div className="mx-auto mb-16 max-w-2xl text-center">
              <Badge
                variant="outline"
                className="mb-2 rounded-full border-primary/30 px-2.5 py-0.5 font-mono text-xs text-primary"
              >
                SPECIFICATIONS
              </Badge>
              <h2 className="mb-4 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
                Local-First Ecosystem Architecture
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                By bypassing the cloud entirely, ExLink delivers near-instant
                network bandwidth capabilities, maximum metadata security, and
                zero external dependency.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {/* Feature 1 */}
              <div className="group flex gap-4 rounded-2xl border bg-card/40 p-5 transition-all hover:bg-card/70 hover:shadow-xs">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 p-3 text-primary transition-transform group-hover:scale-105">
                  <RefreshCw className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="mb-2 font-heading text-base font-semibold">
                    UDP Subnet Discovery
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Zero manual pairing. By broadcasting heartbeat signals over
                    UDP port 41234, ExLink automatically detects running peers
                    inside your local router subnet.
                  </p>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="group flex gap-4 rounded-2xl border bg-card/40 p-5 transition-all hover:bg-card/70 hover:shadow-xs">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 p-3 text-primary transition-transform group-hover:scale-105">
                  <HardDrive className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="mb-2 font-heading text-base font-semibold">
                    Express.js Binary Streaming
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    High throughput rates. ExLink runs a high-performance
                    Express server on port 3030 which streams files
                    chunk-by-chunk directly from the hard drive buffer.
                  </p>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="group flex gap-4 rounded-2xl border bg-card/40 p-5 transition-all hover:bg-card/70 hover:shadow-xs">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 p-3 text-primary transition-transform group-hover:scale-105">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="mb-2 font-heading text-base font-semibold">
                    Absolute Privacy
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    No middleman. Files never leave your local LAN, eliminating
                    security risks, server storage limits, internet bandwidth
                    usage, and data leaks.
                  </p>
                </div>
              </div>

              {/* Feature 4 */}
              <div className="group flex gap-4 rounded-2xl border bg-card/40 p-5 transition-all hover:bg-card/70 hover:shadow-xs">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 p-3 text-primary transition-transform group-hover:scale-105">
                  <Layers className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="mb-2 font-heading text-base font-semibold">
                    Robust IPC Bridge
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Isolation and safety. The Electron desktop app implements
                    context bridge IPC parameters, keeping your native file
                    systems safe while showing progress logs in React.
                  </p>
                </div>
              </div>

              {/* Feature 5 */}
              <div className="group flex gap-4 rounded-2xl border bg-card/40 p-5 transition-all hover:bg-card/70 hover:shadow-xs">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 p-3 text-primary transition-transform group-hover:scale-105">
                  <Layers className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="mb-2 font-heading text-base font-semibold">
                    Dynamic Buffering
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Optimized memory control. Stream files of arbitrary sizes
                    (from text snippets to 50GB 4K videos) without running out
                    of RAM or encountering browser timeouts.
                  </p>
                </div>
              </div>

              {/* Feature 6 */}
              <div className="group flex gap-4 rounded-2xl border bg-card/40 p-5 transition-all hover:bg-card/70 hover:shadow-xs">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 p-3 text-primary transition-transform group-hover:scale-105">
                  <Share2 className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="mb-2 font-heading text-base font-semibold">
                    Cross-Platform Sync
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Native compatibility. Connect easily between Windows
                    desktops, macOS laptops, Linux servers, Android mobile
                    clients, and iOS devices.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Get Desktop/Mobile clients section */}
        <section className="py-20 text-center">
          <div className="container mx-auto max-w-3xl px-4">
            <h2 className="mb-4 font-heading text-2xl font-bold">
              Coordinate Transfers Natively
            </h2>
            <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
              ExLink requires host servers to run on client systems to authorize
              local transfers. Get the native builds for desktop and mobile
              devices.
            </p>
            <Button
              className="bg-primary font-semibold text-primary-foreground hover:bg-primary/95"
              asChild
            >
              <a href="/download">
                Download Client Installer{" "}
                <Download className="ml-1.5 h-4 w-4" />
              </a>
            </Button>
          </div>
        </section>

        {/* Technical FAQ & Troubleshooting Section */}
        <section id="technical" className="border-t border-b bg-muted/20 py-20">
          <div className="container mx-auto max-w-4xl px-4">
            <div className="mb-12 text-center">
              <Badge
                variant="outline"
                className="mb-2 rounded-full border-primary/30 px-2.5 py-0.5 font-mono text-xs text-primary"
              >
                FAQ &amp; SPECS
              </Badge>
              <h2 className="mb-2 font-heading text-2xl font-bold tracking-tight md:text-3xl">
                Network &amp; Security Specs
              </h2>
              <p className="text-sm text-muted-foreground">
                Understand the technical protocols, custom ports, and subnet
                firewall operations behind ExLink.
              </p>
            </div>

            <Accordion
              type="single"
              collapsible
              className="w-full rounded-xl border bg-card/35 p-2"
            >
              <AccordionItem value="item-1">
                <AccordionTrigger className="px-4 text-sm font-semibold hover:no-underline">
                  What ports does ExLink use and why?
                </AccordionTrigger>
                <AccordionContent className="px-4 text-xs leading-relaxed text-muted-foreground">
                  ExLink relies on two primary ports:
                  <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 font-mono text-[11px] text-foreground">
                    <li>
                      <strong>UDP 41234</strong>: Used for peer discovery
                      heartbeats. Active clients broadcast or listen for UDP
                      multicast sweeps inside their LAN subnet.
                    </li>
                    <li>
                      <strong>TCP 3030</strong>: Used for HTTP handshakes and
                      direct binary file streaming using Express.js streams.
                    </li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2">
                <AccordionTrigger className="px-4 text-sm font-semibold hover:no-underline">
                  Why is my ExLink app not discovering other devices?
                </AccordionTrigger>
                <AccordionContent className="px-4 text-xs leading-relaxed text-muted-foreground">
                  Discovery failures are almost always related to local subnet
                  configurations or firewalls:
                  <ol className="mt-2 flex list-decimal flex-col gap-1.5 pl-5 text-[11px]">
                    <li>
                      Ensure all devices are connected to the{" "}
                      <strong>same local network router</strong> (i.e. same
                      subnet like 192.168.1.x).
                    </li>
                    <li>
                      Verify your OS firewall allows traffic on **UDP port
                      41234** and **TCP port 3030**. On Windows, make sure you
                      configure ExLink for "Private Network" access.
                    </li>
                    <li>
                      Ensure router "AP Isolation" or "Client Isolation"
                      settings are **disabled**, as they prevent Wi-Fi devices
                      from speaking directly to each other.
                    </li>
                  </ol>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3">
                <AccordionTrigger className="px-4 text-sm font-semibold hover:no-underline">
                  Is local transfer encrypted and secure?
                </AccordionTrigger>
                <AccordionContent className="px-4 text-xs leading-relaxed text-muted-foreground">
                  Yes, it is secure by isolation. Because ExLink is a local-only
                  application, file data is streamed directly over your local
                  router and never uploaded to any public cloud server. Since
                  the transfer is confined to your physical premises, no
                  external entities can eavesdrop on your data. For sensitive
                  setups, you can configure custom TLS/SSL handshakes within the
                  settings of your ExLink Desktop client.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-4">
                <AccordionTrigger className="px-4 text-sm font-semibold hover:no-underline">
                  Does it support large files like folders or HD video archives?
                </AccordionTrigger>
                <AccordionContent className="px-4 text-xs leading-relaxed text-muted-foreground">
                  Absolutely. ExLink uses Node.js filesystem streams and HTTP
                  chunked response headers. This means file buffers are
                  processed in small chunks (e.g. 64KB) on the fly rather than
                  loaded completely into RAM. You can stream 50GB+ files
                  seamlessly across your network without experiencing
                  application crashes or lag.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </section>
      </main>

      {/* Footer Section */}
      <footer className="border-t bg-muted/40 py-12 text-xs text-muted-foreground">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="mb-8 grid grid-cols-1 gap-8 md:grid-cols-4">
            {/* Branding Column */}
            <div className="flex flex-col gap-3 md:col-span-2">
              <div className="flex items-center gap-2">
                <Logo size={28} fillColor="var(--primary)" />
                <span className="font-heading text-base font-semibold tracking-tight text-foreground">
                  ExLink Subnet Sync
                </span>
              </div>
              <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                ExLink is an offline-first file transfer client allowing
                high-speed local data sharing over UDP peer discovery and
                Express server streaming.
              </p>
            </div>

            {/* Links Column */}
            <div className="flex flex-col gap-3">
              <h4 className="font-mono text-sm font-semibold tracking-wide text-foreground uppercase">
                Quick Navigation
              </h4>
              <div className="flex flex-col gap-2 text-xs">
                <a
                  href="#features"
                  className="transition-colors hover:text-foreground"
                >
                  Core Features
                </a>
                <a
                  href="/web"
                  className="transition-colors hover:text-foreground"
                >
                  Web Station
                </a>
                <a
                  href="/download"
                  className="transition-colors hover:text-foreground"
                >
                  Downloads
                </a>
                <a
                  href="#technical"
                  className="transition-colors hover:text-foreground"
                >
                  Troubleshooting
                </a>
              </div>
            </div>

            {/* Social Column using @iconify/react */}
            <div className="flex flex-col gap-3">
              <h4 className="font-mono text-sm font-semibold tracking-wide text-foreground uppercase">
                Social Hub
              </h4>
              <div className="flex gap-4">
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground transition-colors hover:text-primary"
                  aria-label="GitHub"
                >
                  <Icon icon="mdi:github" className="h-6 w-6" />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground transition-colors hover:text-primary"
                  aria-label="Twitter"
                >
                  <Icon icon="ri:twitter-x-fill" className="h-6 w-6" />
                </a>
                <a
                  href="https://discord.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground transition-colors hover:text-primary"
                  aria-label="Discord"
                >
                  <Icon icon="mdi:discord" className="h-6 w-6" />
                </a>
                <a
                  href="https://telegram.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground transition-colors hover:text-primary"
                  aria-label="Telegram"
                >
                  <Icon icon="mdi:telegram" className="h-6 w-6" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t pt-6 font-mono text-[10px] text-muted-foreground/75 sm:flex-row">
            <div>
              &copy; {year} ExLink Project. All transfers
              confined to LAN.
            </div>
            <div className="flex items-center gap-1">
              <span>Status:</span>
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500"></span>
              <span className="font-semibold text-emerald-500">
                Active Node Sweep
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
