import { useState, useEffect } from "react"
import {
  File,
  Folder,
  Clipboard,
  RotateCcw,
  Target,
  Heart,
  Smartphone,
  AlignLeft,
  Laptop,
  Monitor,
  X,
  Plus,
  ChevronLeft,
  Trash2,
  FileText,
  Paperclip,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { motion, AnimatePresence } from "motion/react"
import { useSelection, SelectedItem } from "../../hooks/useSelection"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"

interface NearbyNode {
  id: string
  name: string
  ip: string
  port: number
  platform: "desktop" | "mobile"
  os?: string // For desktop: Windows, MacOS, Linux
  brand?: string // For mobile: Tecno, Samsung, etc.
}

// SendPage manages the source side of file transfers: selecting items and discovering target devices
export function SendPage() {
  // Discovery State: List of active ExLink stations found on the LAN
  const [devices, setDevices] = useState<NearbyNode[]>([])
  const [isRefreshingDevices, setIsRefreshingDevices] = useState(false)

  // Centralized Selection Hook: Tracks files, folders, and text objects ready for transfer
  const { selectedItems, addItems, clearSelection, hasSelection, removeItem } =
    useSelection()

  // UI Component States
  const [isTextDialogOpen, setIsTextDialogOpen] = useState(false)
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [textInput, setTextInput] = useState("")
  const [favoriteIds, setFavoriteIds] = useState<string[]>([])

  const totalSize = selectedItems.reduce(
    (acc, item) => acc + (item.size || 0),
    0
  )
  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B"
    const k = 1024
    const sizes = ["B", "KB", "MB", "GB", "TB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i]
  }

  // Discovery Worker: Syncs the UI with the background network scanner
  useEffect(() => {
    // Initial fetch of already known devices
    window.ipcRenderer.invoke("get-nearby-nodes").then((nodes) => {
      setDevices(nodes as NearbyNode[])
    })

    // Event listener for real-time subnet updates from Electron main process
    const removeListener = window.ipcRenderer.on(
      "nearby-nodes-updated",
      (_, nodes: NearbyNode[]) => {
        setDevices(nodes)
      }
    )

    return () => {
      if (removeListener) removeListener()
    }
  }, [])

  useEffect(() => {
    const stored = localStorage.getItem("favoriteDeviceIds")
    if (stored) {
      try {
        setFavoriteIds(JSON.parse(stored))
      } catch (e) {
        console.error(e)
      }
    }
  }, [])

  const toggleFavorite = (e: React.MouseEvent, deviceId: string) => {
    e.stopPropagation()
    const nextFavorites = favoriteIds.includes(deviceId)
      ? favoriteIds.filter((id) => id !== deviceId)
      : [...favoriteIds, deviceId]

    setFavoriteIds(nextFavorites)
    localStorage.setItem("favoriteDeviceIds", JSON.stringify(nextFavorites))
  }

  const sortedDevices = [...devices].sort((a, b) => {
    const aFav = favoriteIds.includes(a.id)
    const bFav = favoriteIds.includes(b.id)
    if (aFav && !bFav) return -1
    if (!aFav && bFav) return 1
    return a.name.localeCompare(b.name)
  })

  // Native File Picker Strategy: Triggers OS-native dialog via IPC for cross-platform support
  const handleFilePick = async () => {
    try {
      const items = (await window.ipcRenderer.invoke("share-files")) as {
        path: string
        name: string
        size: number
      }[]
      if (items && items.length > 0) {
        // Map native paths to internal Selection Schema
        const newItems: SelectedItem[] = items.map((item) => ({
          id: `${item.path}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          name: item.name,
          size: item.size,
          type: "file",
          path: item.path,
        }))
        addItems(newItems)
        toast.success(`Added ${newItems.length} files`)
      }
    } catch (e) {
      console.error(e)
    }
  }

  // Folder Picker Integration: Allows selecting entire directories (handled recursively by backend)
  const handleFolderPick = async () => {
    try {
      const items = (await window.ipcRenderer.invoke("share-folders")) as {
        path: string
        name: string
        size: number
      }[]
      if (items && items.length > 0) {
        const newItems: SelectedItem[] = items.map((item) => ({
          id: `${item.path}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          name: item.name,
          size: item.size,
          type: "folder",
          path: item.path,
        }))
        addItems(newItems)
        toast.success(`Added ${newItems.length} folders`)
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText()
      if (text) {
        const newItem: SelectedItem = {
          id: `paste-${Date.now()}`,
          name: "Pasted Text",
          size: text.length,
          type: "text",
          content: text,
        }
        addItems([newItem])
        toast.success("Text pasted from clipboard")
      } else {
        toast.error("Clipboard is empty or does not contain text")
      }
    } catch {
      toast.error("Failed to read clipboard")
    }
  }

  const handleTextAdd = () => {
    if (textInput.trim()) {
      const newItem: SelectedItem = {
        id: `text-${Date.now()}`,
        name: "Text Content",
        size: textInput.length,
        type: "text",
        content: textInput,
      }
      addItems([newItem])
      setTextInput("")
      setIsTextDialogOpen(false)
      toast.success("Text added to selection")
    }
  }

  // Transfer Initiation: Handshakes with the selected device to prompt user acceptance
  const handleDeviceClick = async (device: NearbyNode) => {
    if (!hasSelection) {
      toast.error("Please select at least one file or item to share first.")
      return
    }

    // Modal feedback for long-running handshake
    toast.loading(`Waiting for ${device.name} to accept...`, { id: "pairing" })

    try {
      // Logic: Tell Main process to send a Pairing Request (JSON over TCP/HTTP)
      await window.ipcRenderer.invoke("initiate-pairing", {
        deviceId: device.id,
        deviceIp: device.ip,
        items: selectedItems,
      })
    } catch {
      toast.error("Failed to initiate pairing.", { id: "pairing" })
    }
  }

  const selectionItems = [
    { label: "File", icon: File, onClick: handleFilePick },
    { label: "Folder", icon: Folder, onClick: handleFolderPick },
    {
      label: "Text",
      icon: AlignLeft,
      onClick: () => setIsTextDialogOpen(true),
    },
    { label: "Paste", icon: Clipboard, onClick: handlePaste },
  ]

  const handleRefresh = async () => {
    setIsRefreshingDevices(true)
    toast.loading("Refreshing devices...", { id: "refresh", duration: 1000 })
    try {
      await window.ipcRenderer.invoke("refresh-discovery")
    } finally {
      // Keep a short visible spinner so users can perceive refresh feedback.
      setTimeout(() => setIsRefreshingDevices(false), 500)
    }
  }

  const getDeviceIcon = (device: NearbyNode) => {
    if (device.platform === "mobile") return Smartphone
    if (device.os === "Windows" || device.os === "Linux") return Laptop
    return Monitor
  }

  if (isDetailsOpen) {
    return (
      <div className="relative flex flex-1 flex-col overflow-hidden bg-background">
        <header className="sticky top-0 z-10 flex h-12 items-center border-b border-border bg-card/50 px-4 backdrop-blur-md">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsDetailsOpen(false)}
            className="mr-2 h-6 w-6 rounded-full hover:bg-muted"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <h1 className="text-xs font-medium text-foreground/80">Selection</h1>
        </header>

        <div className="mx-auto w-full max-w-2xl flex-1 space-y-2 overflow-y-auto p-4">
          <div className="mb-4 flex items-center justify-between px-1">
            <div className="space-y-0 text-[10px]">
              <p className="text-muted-foreground">
                Files: {selectedItems.length}
              </p>
              <p className="text-muted-foreground">
                Size: {formatSize(totalSize)}
              </p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={clearSelection}
              className="h-6 rounded-full bg-primary/10 px-3 text-[10px] font-semibold text-primary hover:bg-primary/20"
            >
              Delete all
            </Button>
          </div>

          <AnimatePresence mode="popLayout">
            {selectedItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.99 }}
                className="group mb-1.5 flex items-center justify-between rounded-xl border border-border/80 bg-card p-2.5 transition-all hover:bg-muted/40"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/50 bg-muted/50">
                    {item.type === "text" ? (
                      <FileText className="h-4 w-4 text-primary/60" />
                    ) : (
                      <Paperclip className="h-4 w-4 text-primary/60" />
                    )}
                  </div>
                  <div className="flex flex-col">
                    <span className="max-w-[180px] truncate text-[11px] font-medium text-foreground/90">
                      {item.name}
                    </span>
                    <span className="font-mono text-[9px] tracking-tighter text-muted-foreground">
                      {formatSize(item.size)}
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeItem(item.id)}
                  className="h-6 w-6 rounded-full text-muted-foreground/50 hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col space-y-6 overflow-y-auto px-6 py-8">
      {/* Selection Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[11px] font-medium text-muted-foreground/60">
            Selection
          </h3>
        </div>

        {hasSelection ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            className="group relative rounded-2xl border border-border bg-card/80 p-4 shadow-sm"
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={clearSelection}
              className="absolute top-3 right-3 h-6 w-6 rounded-full text-muted-foreground/60 transition-all hover:bg-muted hover:text-foreground"
            >
              <X className="h-3 w-3" />
            </Button>

            <div className="space-y-3">
              <div className="space-y-0">
                <p className="text-xs font-medium text-foreground">
                  Files: {selectedItems.length}
                </p>
                <p className="text-[10px] tracking-tight text-muted-foreground/80">
                  Size: {formatSize(totalSize)}
                </p>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
                {selectedItems.slice(0, 8).map((item) => (
                  <div
                    key={item.id}
                    className="flex h-10 w-9 shrink-0 items-center justify-center rounded-lg border border-border/50 bg-muted/50"
                  >
                    <Paperclip
                      className="h-3.5 w-3.5 text-muted-foreground/60"
                      strokeWidth={1.5}
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsDetailsOpen(true)}
                  className="h-7 rounded-full px-3 text-[10px] font-semibold text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  onClick={() => setIsAddMenuOpen(true)}
                  className="flex h-7 gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-4 font-semibold text-primary transition-all hover:bg-primary/20"
                >
                  <Plus className="h-3 w-3" />
                  <span className="text-[10px]">Add item</span>
                </Button>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-4 gap-3">
            {selectionItems.map((item) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1"
                onClick={item.onClick}
              >
                <Card className="group flex h-full min-h-[85px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-border/80 bg-card py-3 shadow-sm transition-all duration-200 hover:bg-muted/80">
                  <div className="rounded-lg bg-muted p-2 transition-colors group-hover:bg-accent/20">
                    <item.icon className="h-3.5 w-3.5 text-muted-foreground transition-colors group-hover:text-primary" />
                  </div>
                  <span className="text-[10px] font-medium tracking-tight text-muted-foreground group-hover:text-foreground">
                    {item.label}
                  </span>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Discovery Section */}
      <section className="space-y-3">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="flex items-center justify-between px-1"
        >
          <h3 className="text-[11px] font-medium text-muted-foreground/60">
            Nearby devices
          </h3>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRefresh}
              disabled={isRefreshingDevices}
              className="h-6 w-6 rounded-full text-muted-foreground/60 transition-all hover:bg-muted hover:text-foreground"
            >
              <RotateCcw
                className={cn(
                  "h-3 w-3",
                  isRefreshingDevices && "animate-spin text-primary"
                )}
                strokeWidth={1.5}
              />
            </Button>
          </div>
        </motion.div>

        <div className="space-y-1.5">
          <AnimatePresence mode="popLayout">
            {sortedDevices.map((device, index) => {
              const DeviceIcon = getDeviceIcon(device)
              const isFavorite = favoriteIds.includes(device.id)
              return (
                <motion.div
                  key={device.id}
                  layout
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.99 }}
                  transition={{ duration: 0.3, delay: index * 0.03 }}
                  onClick={() => handleDeviceClick(device)}
                >
                  <div className="group flex w-full cursor-pointer items-center justify-between rounded-xl border border-border/80 bg-card/60 p-3 transition-all duration-200 hover:border-accent/40 hover:bg-muted/40">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border/40 bg-muted transition-all group-hover:bg-accent/20">
                        <DeviceIcon
                          className="h-4.5 w-4.5 text-foreground/80 transition-transform group-hover:scale-105"
                          strokeWidth={1.5}
                        />
                      </div>
                      <div className="flex flex-col items-start gap-0">
                        <h4 className="m-0 text-xs font-medium tracking-tight text-foreground">
                          {device.name}
                        </h4>
                        <div className="flex gap-1">
                          <Badge
                            variant="secondary"
                            className="rounded border-none bg-muted/50 px-1.5 py-0 font-mono text-[8px] font-bold tracking-tighter text-muted-foreground"
                          >
                            #{device.id.slice(-3)}
                          </Badge>
                          <Badge
                            variant="secondary"
                            className="rounded border-none bg-muted/50 px-1.5 py-0 font-mono text-[8px] font-bold tracking-tighter text-muted-foreground"
                          >
                            {device.os || device.brand?.slice(0, 6) || "Other"}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => toggleFavorite(e, device.id)}
                        className={`h-7 w-7 rounded-full transition-all ${isFavorite ? "text-primary" : "text-muted-foreground/30 hover:text-foreground/60"}`}
                      >
                        <Heart
                          className={`h-3 w-3 ${isFavorite ? "fill-current" : ""}`}
                          strokeWidth={1.5}
                        />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
          {devices.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center gap-3 py-12 text-muted-foreground"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-muted/60">
                <Target className="h-5 w-5 animate-pulse text-primary/80" />
              </div>
              <p className="text-[10px] font-semibold tracking-widest text-muted-foreground/80">
                Searching...
              </p>
            </motion.div>
          )}
        </div>
      </section>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="flex flex-1 flex-col items-center justify-end gap-4 pt-4 pb-2"
      >
        <Button
          variant="link"
          className="h-auto p-0 text-[9px] font-semibold tracking-widest text-primary/80 transition-all hover:text-primary hover:no-underline"
        >
          Troubleshoot
        </Button>
        <p className="max-w-[200px] text-center text-[9px] leading-relaxed font-medium tracking-wide text-muted-foreground/60">
          Target must belong to current local frequency station.
        </p>
      </motion.div>

      {/* Add Menu Dialog */}
      <Dialog open={isAddMenuOpen} onOpenChange={setIsAddMenuOpen}>
        <DialogContent className="max-w-[230px] rounded-[28px] border border-border bg-background p-5 shadow-2xl">
          <DialogHeader className="items-center space-y-1 text-center">
            <DialogTitle className="text-sm font-semibold text-foreground">
              Add to selection
            </DialogTitle>
            <p className="text-[9px] tracking-wide text-muted-foreground">
              Select share type
            </p>
          </DialogHeader>
          <div className="py-4">
            <div className="grid grid-cols-2 gap-2">
              {selectionItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => {
                    item.onClick()
                    setIsAddMenuOpen(false)
                  }}
                  className="group flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border border-border bg-card p-3 transition-all hover:bg-muted"
                >
                  <item.icon className="h-5 w-5 text-primary/80 transition-transform group-hover:scale-105" />
                  <span className="text-[9px] font-bold tracking-tighter text-primary">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <DialogFooter className="sm:justify-center">
            <Button
              variant="ghost"
              onClick={() => setIsAddMenuOpen(false)}
              className="h-6 px-0 text-[8px] font-bold tracking-widest text-muted-foreground hover:bg-transparent hover:text-foreground"
            >
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Text Dialog */}
      <Dialog open={isTextDialogOpen} onOpenChange={setIsTextDialogOpen}>
        <DialogContent className="shadow-3xl max-w-xs rounded-2xl border border-border bg-background p-5">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-sm font-semibold text-foreground">
              Enter Text Message
            </DialogTitle>
          </DialogHeader>
          <div className="py-3">
            <Textarea
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Content..."
              className="min-h-[120px] rounded-xl border border-border bg-card p-3 text-xs leading-normal text-foreground placeholder:text-muted-foreground/40 focus-visible:ring-primary/10"
            />
          </div>
          <DialogFooter className="flex-row gap-2 sm:justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsTextDialogOpen(false)}
              className="h-8 rounded-lg px-3 text-[10px] font-semibold hover:bg-muted"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleTextAdd}
              disabled={!textInput.trim()}
              className="h-8 rounded-lg bg-primary px-4 text-[10px] font-bold text-primary-foreground shadow-lg shadow-primary/10 hover:bg-primary/90"
            >
              Add
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
