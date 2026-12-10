import {
  History,
  Info,
  X,
  Trash2,
  FolderOpen,
  FileText,
  Clock,
  Wifi,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { LogoIcon } from "../common/Logo"
import { useState, useEffect } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"

interface HistoryItem {
  id: string
  name: string
  size: number
  timestamp: number
  from: string
  path?: string
}

// ReceivePage serves as the landing view for the desktop app, displaying identity and transfer history
export function ReceivePage() {
  // --- Persona States ---
  const [deviceName, setDeviceName] = useState("")
  const [deviceId, setDeviceId] = useState("")
  const [deviceIp, setDeviceIp] = useState("")
  const [devicePort, setDevicePort] = useState<number | null>(null)

  // --- History & UI Navigation States ---
  const [showHistory, setShowHistory] = useState(false)
  const [history, setHistory] = useState<HistoryItem[]>([])

  // Identity & History Worker: Synchronizes local storage pulses with React state
  useEffect(() => {
    // Strategy: Fetch unique station identifiers once on component mount
    window.ipcRenderer.invoke("get-server-info").then((res) => {
      const info = res as { name: string; id: string; ip: string; port: number }
      setDeviceName(info.name)
      setDeviceId(info.id)
      setDeviceIp(info.ip)
      setDevicePort(info.port)
    })

    // Strategy: Decrypt and load persistent transfer logs from browser's LocalStorage
    const loadHistory = () => {
      const historyJson = localStorage.getItem("transfer-history")
      if (historyJson) {
        setHistory(JSON.parse(historyJson))
      }
    }

    loadHistory()

    // Pub/Sub: Listen for global 'history-updated' events fired by the IPC listener in App.tsx
    window.addEventListener("history-updated", loadHistory)
    return () => window.removeEventListener("history-updated", loadHistory)
  }, [])

  const clearHistory = () => {
    localStorage.removeItem("transfer-history")
    setHistory([])
  }

  // Native Integration: Opens the OS-specific file explorer pointing to the downloads folder
  const openFolder = () => {
    window.ipcRenderer.invoke("open-folder")
  }

  const openFile = (path?: string) => {
    if (path) {
      window.ipcRenderer.invoke("open-file", path)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (!bytes || bytes === 0) return "0 B"
    const k = 1024
    const sizes = ["B", "KB", "MB", "GB", "TB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i]
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (showHistory) {
    return (
      <div className="flex flex-1 animate-in flex-col bg-background duration-300 fade-in">
        {/* History Header */}
        <div className="flex shrink-0 items-center justify-between border-b p-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-full hover:bg-muted"
              onClick={() => setShowHistory(false)}
            >
              <X className="h-5 w-5" />
            </Button>
            <h2 className="text-2xl font-bold tracking-tight">
              Transfer History
            </h2>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-2 rounded-full px-4 font-semibold"
              onClick={openFolder}
            >
              <FolderOpen className="h-4 w-4" />
              Open Folder
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-2 rounded-full px-4 font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={clearHistory}
            >
              <Trash2 className="h-4 w-4" />
              Clear
            </Button>
          </div>
        </div>

        {/* History Content */}
        <div className="relative flex-1 overflow-hidden">
          {history.length > 0 ? (
            <ScrollArea className="h-full px-6 py-4">
              <div className="mx-auto max-w-5xl space-y-3">
                {[...history].reverse().map((item) => (
                  <div
                    key={item.id}
                    className="group flex cursor-pointer items-center gap-4 rounded-2xl border border-transparent bg-muted/30 p-4 transition-all duration-200 hover:border-border hover:bg-muted/50"
                    onClick={() => openFile(item.path)}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border bg-background shadow-sm transition-transform duration-300 group-hover:scale-110">
                      <FileText className="h-6 w-6 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between">
                        <p className="truncate text-sm font-bold tracking-tight">
                          {item.name}
                        </p>
                        <p className="flex items-center gap-1 text-[10px] font-bold tracking-wider text-muted-foreground/60">
                          <Clock className="h-3 w-3" />
                          {formatDate(item.timestamp)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-muted-foreground/80">
                          {formatFileSize(item.size)}
                        </span>
                        <span className="text-[11px] text-muted-foreground/40">
                          •
                        </span>
                        <span className="text-[11px] font-bold text-primary/80">
                          From: {item.from}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 opacity-40">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                <History size={40} className="text-muted-foreground" />
              </div>
              <p className="text-lg font-bold tracking-tight">
                No transfers yet
              </p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex flex-1 animate-in flex-col items-center justify-center p-8 duration-500 fade-in">
      {/* Top Right Actions */}
      <div className="absolute top-4 right-4 flex gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-full hover:bg-muted"
          onClick={() => setShowHistory(true)}
        >
          <History className="h-5 w-5 text-muted-foreground" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-full hover:bg-muted"
        >
          <Info className="h-5 w-5 text-muted-foreground" />
        </Button>
      </div>

      {/* Central Icon Area */}
      <div className="relative mb-12 flex items-center justify-center">
        <LogoIcon
          size={192}
          className="opacity-90 transition-transform duration-500 hover:scale-105"
        />
      </div>

      {/* Device Info Card */}
      <div className="mb-12 w-full max-w-sm space-y-4 rounded-2xl border border-border/50 bg-card/30 p-6 shadow-lg backdrop-blur-md transition-all duration-300 select-none hover:border-primary/30">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-extrabold text-primary-foreground shadow-inner shadow-black/10">
            {(deviceName || "D")[0].toUpperCase()}
          </div>
          <div className="min-w-0 flex-1 text-left">
            <h2 className="truncate text-xl font-bold tracking-tight">
              {deviceName || "Loading..."}
            </h2>
            <p className="font-mono text-xs font-semibold tracking-wider text-muted-foreground opacity-80">
              ID: #{deviceId}
            </p>
          </div>
        </div>

        <div className="h-px bg-border/50" />

        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Wifi className="h-4 w-4" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-[10px] font-bold tracking-wider uppercase opacity-60">
              IP Address
            </p>
            <p className="font-mono text-sm font-bold text-foreground">
              {deviceIp
                ? `${deviceIp}${devicePort ? `:${devicePort}` : ""}`
                : "Not connected"}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Save Toggle */}
      {/*
        Quick Save Toggle (disabled for now)
        <div className="space-y-4 w-full max-w-xs">
          <p className="text-sm font-medium text-muted-foreground text-center">Quick Save</p>
          <div className="flex items-center justify-center bg-muted/50 p-1 rounded-full border">
            {["Off", "Favorites", "On"].map((option) => (
              <button
                key={option}
                className={`px-6 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
                  option === "Favorites" 
                    ? "bg-background text-foreground shadow-sm px-8" 
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      */}
    </div>
  )
}
