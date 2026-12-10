"use client"

import * as React from "react"
import { useTheme } from "@/components/theme-provider"
import { Logo } from "@/components/logo"
import { Button } from "@repo/ui/components/button"
import { Badge } from "@repo/ui/components/badge"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@repo/ui/components/card"
import { Icon } from "@iconify/react"
import {
  Laptop,
  Smartphone,
  Download,
  Sun,
  Moon,
  ChevronRight,
  ArrowLeft,
  ExternalLink,
} from "lucide-react"

export default function DownloadPage() {
  const { resolvedTheme, setTheme } = useTheme()
  const [year, setYear] = React.useState(2026)

  React.useEffect(() => {
    setYear(new Date().getFullYear())
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground antialiased transition-colors duration-300">
      {/* Banner */}
      <div className="flex items-center justify-center gap-2 border-b border-primary/20 bg-primary/10 px-4 py-2 text-center text-xs font-medium text-primary">
        ExLink Server active in Local Subnet: listening on TCP 3030 &amp; UDP
        41234
      </div>

      {/* Header */}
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

          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <a
              href="/#features"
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
              href="/#technical"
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
        <section className="relative overflow-hidden pt-12 pb-8 text-center md:pt-20 md:pb-12">
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] bg-[size:14px_24px]"></div>
          <div className="absolute top-0 right-1/4 -z-10 h-[250px] w-[250px] rounded-full bg-primary/10 blur-[90px]" />

          <div className="container mx-auto max-w-4xl px-4">
            <Button
              variant="ghost"
              size="sm"
              className="mb-4 text-muted-foreground hover:text-foreground"
              asChild
            >
              <a href="/">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Landing Page
              </a>
            </Button>

            <h1 className="mb-4 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">
              Get ExLink Client Applications
            </h1>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              ExLink works best when installed natively. Run client applications
              to discover subnet neighbors and host transfer channels
              automatically.
            </p>
          </div>
        </section>

        {/* Downloads Grid */}
        <section className="pb-24">
          <div className="container mx-auto max-w-5xl px-4">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {/* Desktop Segment */}
              <div className="flex flex-col gap-6">
                <div className="mb-2 flex items-center gap-2 border-b pb-3">
                  <div className="rounded-lg bg-primary/10 p-2 text-primary">
                    <Laptop className="h-5 w-5" />
                  </div>
                  <h2 className="font-heading text-xl font-bold">
                    Desktop Platforms
                  </h2>
                  <Badge
                    variant="secondary"
                    className="ml-auto font-mono text-[10px]"
                  >
                    v1.2.0 stable
                  </Badge>
                </div>

                {/* Windows Card */}
                <Card className="group relative overflow-hidden border bg-card/60 backdrop-blur-xs">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon
                          icon="mdi:microsoft-windows"
                          className="h-6 w-6 text-sky-500"
                        />
                        <CardTitle className="text-base">
                          Windows Setup
                        </CardTitle>
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">
                        .exe installer
                      </span>
                    </div>
                    <CardDescription className="pt-1 text-xs">
                      Supports Windows 10 &amp; 11 (64-bit). Autoconfigures
                      Windows Firewall profiles.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-4">
                    <Button className="w-full bg-primary text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/95">
                      <Download className="mr-1.5 h-4 w-4" /> Download Setup.exe
                    </Button>
                  </CardContent>
                </Card>

                {/* macOS Card */}
                <Card className="group relative overflow-hidden border bg-card/60 backdrop-blur-xs">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon
                          icon="mdi:apple"
                          className="h-6 w-6 text-foreground"
                        />
                        <CardTitle className="text-base">
                          macOS Apple Silicon &amp; Intel
                        </CardTitle>
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">
                        .dmg disk image
                      </span>
                    </div>
                    <CardDescription className="pt-1 text-xs">
                      Universal package optimized for M1/M2/M3 chips and Intel
                      Core processes.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-4">
                    <Button className="w-full bg-primary text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/95">
                      <Download className="mr-1.5 h-4 w-4" /> Download
                      Universal.dmg
                    </Button>
                  </CardContent>
                </Card>

                {/* Linux Card */}
                <Card className="group relative overflow-hidden border bg-card/60 backdrop-blur-xs">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon
                          icon="mdi:linux"
                          className="h-6 w-6 text-amber-500"
                        />
                        <CardTitle className="text-base">
                          Linux Client
                        </CardTitle>
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">
                        .AppImage binary
                      </span>
                    </div>
                    <CardDescription className="pt-1 text-xs">
                      Portable sandbox package. Works on Ubuntu, Debian, Fedora,
                      and Arch.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-4">
                    <Button className="w-full bg-primary text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/95">
                      <Download className="mr-1.5 h-4 w-4" /> Download AppImage
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Mobile Segment */}
              <div className="flex flex-col gap-6">
                <div className="mb-2 flex items-center gap-2 border-b pb-3">
                  <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <h2 className="font-heading text-xl font-bold">
                    Mobile Clients
                  </h2>
                  <Badge
                    variant="secondary"
                    className="ml-auto font-mono text-[10px]"
                  >
                    v1.0.5 beta
                  </Badge>
                </div>

                {/* iOS Card */}
                <Card className="group relative overflow-hidden border bg-card/60 backdrop-blur-xs">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon
                          icon="mdi:apple"
                          className="h-6 w-6 text-foreground"
                        />
                        <CardTitle className="text-base">
                          iOS App Store
                        </CardTitle>
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">
                        App Store Link
                      </span>
                    </div>
                    <CardDescription className="pt-1 text-xs">
                      Compatible with iPhone and iPad running iOS 15+. Requires
                      local network authorization.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-4">
                    <Button className="w-full bg-primary text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/95">
                      <ExternalLink className="mr-1.5 h-4 w-4" /> Open in App
                      Store
                    </Button>
                  </CardContent>
                </Card>

                {/* Android Card */}
                <Card className="group relative overflow-hidden border bg-card/60 backdrop-blur-xs">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon
                          icon="mdi:android"
                          className="h-6 w-6 text-emerald-500"
                        />
                        <CardTitle className="text-base">
                          Android Application
                        </CardTitle>
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">
                        .apk file
                      </span>
                    </div>
                    <CardDescription className="pt-1 text-xs">
                      Direct APK download for Android phones. Supports Android
                      8.0 and above.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-4">
                    <Button className="w-full bg-primary text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/95">
                      <Download className="mr-1.5 h-4 w-4" /> Download
                      Client.apk
                    </Button>
                  </CardContent>
                </Card>

                {/* Quick Info Tip */}
                <div className="flex flex-col gap-2 rounded-xl border border-dashed bg-muted/20 p-4 text-xs text-muted-foreground">
                  <p className="font-semibold text-foreground">
                    💡 Local Discovery Authorization
                  </p>
                  <p className="leading-relaxed">
                    On modern operating systems (especially iOS, macOS, and
                    Windows), security permissions restrict apps from scanning
                    local network subnets automatically. Ensure you accept the
                    "Local Network Discovery" prompt upon first launching
                    ExLink.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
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
                  href="/#features"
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
                  href="/#technical"
                  className="transition-colors hover:text-foreground"
                >
                  Troubleshooting
                </a>
              </div>
            </div>

            {/* Social Column */}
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
