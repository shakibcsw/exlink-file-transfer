import { Card } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { useTheme, ColorTheme } from "@/components/theme-provider"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { LogoIcon } from "../common/Logo"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Dices,
  Sliders,
  Globe,
  Download,
  Info,
  Shield,
  Heart,
  RefreshCw,
  Edit2,
  FolderOpen,
  ArrowUpCircle,
} from "lucide-react"
import {
  uniqueNamesGenerator,
  adjectives,
  animals,
} from "unique-names-generator"

// SettingsPage manages user preferences for appearance, identity, and background server behavior
export function SettingsPage() {
  // --- UI & Theming Hooks ---
  const { theme, setTheme, colorTheme, setColorTheme } = useTheme()

  // --- Identity States ---
  const [deviceName, setDeviceName] = useState("")
  const [deviceNameDraft, setDeviceNameDraft] = useState("")
  const [isSavingName, setIsSavingName] = useState(false)
  const [deviceNameDialogOpen, setDeviceNameDialogOpen] = useState(false)

  // --- Server & Filesystem States ---
  const [serverRunning, setServerRunning] = useState(true)
  const [nameChanged, setNameChanged] = useState(false)
  const [saveToFolder, setSaveToFolder] = useState("")
  const [aboutDialogOpen, setAboutDialogOpen] = useState(false)

  // --- Auto-updater States ---
  const [updateStatus, setUpdateStatus] = useState<
    | "idle"
    | "checking"
    | "available"
    | "downloading"
    | "downloaded"
    | "not-available"
    | "error"
  >("idle")
  const [updateVersion, setUpdateVersion] = useState("")
  const [downloadPercent, setDownloadPercent] = useState(0)
  const [updaterError, setUpdaterError] = useState("")

  // Auto-updater event listeners
  useEffect(() => {
    const unsubscribeChecking = window.ipcRenderer.on("update:checking", () => {
      setUpdateStatus("checking")
      setUpdaterError("")
    })

    const unsubscribeAvailable = window.ipcRenderer.on(
      "update:available",
      (_event, version) => {
        setUpdateStatus("available")
        setUpdateVersion(version as string)
        setDownloadPercent(0)
        setUpdaterError("")
      }
    )

    const unsubscribeNotAvailable = window.ipcRenderer.on(
      "update:not-available",
      () => {
        setUpdateStatus("not-available")
        setUpdaterError("")
      }
    )

    const unsubscribeProgress = window.ipcRenderer.on(
      "update:download-progress",
      (_event, progressObj) => {
        setUpdateStatus("downloading")
        const progress = progressObj as { percent?: number }
        if (progress && typeof progress.percent === "number") {
          setDownloadPercent(Math.round(progress.percent))
        }
      }
    )

    const unsubscribeDownloaded = window.ipcRenderer.on(
      "update:downloaded",
      (_event, version) => {
        setUpdateStatus("downloaded")
        setUpdateVersion(version as string)
        setUpdaterError("")
      }
    )

    const unsubscribeError = window.ipcRenderer.on(
      "update:error",
      (_event, errorMsg) => {
        setUpdateStatus("error")
        setUpdaterError(errorMsg as string)
      }
    )

    return () => {
      unsubscribeChecking()
      unsubscribeAvailable()
      unsubscribeNotAvailable()
      unsubscribeProgress()
      unsubscribeDownloaded()
      unsubscribeError()
    }
  }, [])

  const handleCheckForUpdates = async () => {
    setUpdateStatus("checking")
    setUpdaterError("")
    try {
      const res = await window.ipcRenderer.invoke("check-for-updates")
      const result = res as { success: boolean; error?: string }
      if (!result.success && result.error) {
        setUpdateStatus("error")
        setUpdaterError(result.error)
        toast.error("Failed to check for updates: " + result.error)
      } else {
        toast.success("Update check completed")
      }
    } catch (e) {
      setUpdateStatus("error")
      setUpdaterError((e as Error).message)
      toast.error("Failed to check for updates")
    }
  }

  const handleRestartAndInstall = async () => {
    try {
      await window.ipcRenderer.invoke("restart-and-install")
    } catch (e) {
      toast.error("Failed to install update: " + (e as Error).message)
    }
  }

  // Preference Sync Worker: Hydrates the UI with persistent settings from the Main process
  useEffect(() => {
    // Identity Sync
    window.ipcRenderer.invoke("get-server-info").then((res) => {
      const info = res as { name: string }
      setDeviceName(info?.name || "")
    })

    // Filesystem Sync: Where are we currently landing bytes?
    window.ipcRenderer.invoke("get-upload-dir").then((res) => {
      const dir = res as string
      setSaveToFolder(dir)
    })

    // Network Sync: Verify if the background TCP listener is active
    window.ipcRenderer.invoke("get-server-status").then((res) => {
      const status = res as { running: boolean }
      setServerRunning(status?.running ?? true)
    })
  }, [])

  const generateRandomName = () => {
    const random = uniqueNamesGenerator({
      dictionaries: [adjectives, animals],
      length: 2,
      separator: " ",
      style: "capital",
    })
    setDeviceNameDraft(random)
  }

  const openDeviceNameDialog = () => {
    setDeviceNameDraft(deviceName)
    setDeviceNameDialogOpen(true)
    setNameChanged(false)
  }

  // Persists the new device identity to the Main process configuration file
  const saveDeviceName = async () => {
    const next = deviceNameDraft.trim()
    if (!next) {
      toast.error("Device name can't be empty")
      return
    }

    const changed = next !== deviceName
    try {
      setIsSavingName(true)
      // Logic: Tell Main process to update its listener/discovery advertisement name
      window.ipcRenderer.send("set-server-name", { name: next })
      setDeviceName(next)
      setDeviceNameDialogOpen(false)
      setNameChanged(changed) // Trigger restart warning if applicable
      toast.success("Device name saved")
    } finally {
      setIsSavingName(false)
    }
  }

  const handleServerStop = async () => {
    try {
      await window.ipcRenderer.invoke("stop-server")
      setServerRunning(false)
      toast.success("Server stopped")
    } catch (e) {
      toast.error("Failed to stop server: " + (e as Error).message)
    }
  }

  const handleServerRestart = async () => {
    try {
      await window.ipcRenderer.invoke("restart-server")
      setServerRunning(true)
      setNameChanged(false)
      toast.success("Server restarted")
    } catch (e) {
      toast.error("Failed to restart server: " + (e as Error).message)
    }
  }

  const handleServerRefresh = async () => {
    try {
      await window.ipcRenderer.invoke("refresh-discovery")
      toast.success("Discovery refreshed")
    } catch (e) {
      toast.error("Failed to refresh: " + (e as Error).message)
    }
  }

  const handleSelectFolder = async () => {
    try {
      const res = await window.ipcRenderer.invoke("select-save-folder")
      const result = res as { path: string }
      if (result && result.path) {
        setSaveToFolder(result.path)
        toast.success("Save folder updated")
      }
    } catch (e) {
      toast.error("Failed to select folder: " + (e as Error).message)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col space-y-6 p-8">
      {/* Redesigned settings sections using separate cards with icons and premium feel */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* General Card */}
        <Card className="flex flex-col space-y-4 rounded-2xl border-muted/40 bg-muted/20 p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-muted/30 pb-2">
            <Sliders className="h-4 w-4 text-primary/80" />
            <h3 className="text-sm font-bold tracking-wide text-foreground">
              General
            </h3>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-2">
              <span className="text-xs font-medium">Theme</span>
              <Select
                value={theme}
                onValueChange={(v) =>
                  setTheme(v as "light" | "dark" | "system")
                }
              >
                <SelectTrigger className="h-8 w-[120px] cursor-pointer rounded-lg border-none bg-muted/50 text-xs">
                  <SelectValue placeholder="Select theme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between p-2">
              <span className="text-xs font-medium">Color Accent</span>
              <Select
                value={colorTheme}
                onValueChange={(v) => setColorTheme(v as ColorTheme)}
              >
                <SelectTrigger className="h-8 w-[120px] cursor-pointer rounded-lg border-none bg-muted/50 text-xs">
                  <SelectValue placeholder="Select color" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="zinc">Default</SelectItem>
                  <SelectItem value="emerald">Emerald</SelectItem>
                  <SelectItem value="violet">Violet</SelectItem>
                  <SelectItem value="blue">Blue</SelectItem>
                  <SelectItem value="amber">Amber</SelectItem>
                  <SelectItem value="rose">Rose</SelectItem>
                  <SelectItem value="random">Random</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Network Card */}
        <Card className="flex flex-col space-y-4 rounded-2xl border-muted/40 bg-muted/20 p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-muted/30 pb-2">
            <Globe className="h-4 w-4 text-primary/80" />
            <h3 className="text-sm font-bold tracking-wide text-foreground">
              Network
            </h3>
          </div>

          <div className="space-y-3">
            {nameChanged && (
              <div className="mb-1 rounded-lg border border-destructive/20 bg-destructive/10 p-2">
                <p className="text-center text-[10px] font-medium text-destructive">
                  Restart the server to apply this setting
                </p>
              </div>
            )}

            <div className="flex items-center justify-between p-2">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-xs font-medium text-foreground">
                  Server
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 text-[10px] font-semibold ${serverRunning ? "text-emerald-500" : "text-destructive"}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${serverRunning ? "animate-pulse bg-emerald-500" : "bg-destructive"}`}
                  />
                  {serverRunning ? "Running" : "Stopped"}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleServerRefresh}
                  className="h-8 w-8 rounded-lg hover:bg-muted/80"
                  title="Refresh discovery"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
                <Switch
                  checked={serverRunning}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      handleServerRestart()
                    } else {
                      handleServerStop()
                    }
                  }}
                  className="cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 p-2">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <Label className="text-xs font-semibold text-foreground">
                  Device name
                </Label>
                <span className="text-[10px] leading-tight text-muted-foreground">
                  Visible to other devices.
                </span>
                <span className="block max-w-full truncate rounded-xl border border-muted/30 bg-muted/30 px-3 py-2 text-xs font-medium text-foreground">
                  {deviceName || "Not set"}
                </span>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={openDeviceNameDialog}
                className="h-9 w-9 shrink-0 self-end rounded-xl hover:bg-muted"
                title="Edit device name"
              >
                <Edit2 className="h-4 w-4 text-muted-foreground" />
              </Button>
            </div>
          </div>
        </Card>

        {/* Receive Card */}
        <Card className="flex flex-col space-y-4 rounded-2xl border-muted/40 bg-muted/20 p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-muted/30 pb-2">
            <Download className="h-4 w-4 text-primary/80" />
            <h3 className="text-sm font-bold tracking-wide text-foreground">
              Receive
            </h3>
          </div>

          <div className="space-y-3">
            <div className="flex flex-col gap-2 p-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1">
                  <Label className="text-xs font-semibold text-foreground">
                    Save to folder
                  </Label>
                  <span className="text-[10px] leading-tight text-muted-foreground">
                    Where received files are saved.
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSelectFolder}
                  className="h-8 shrink-0 rounded-lg px-3 text-xs font-medium hover:bg-muted"
                >
                  <FolderOpen className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
                  Change
                </Button>
              </div>
              {saveToFolder && (
                <div className="max-w-full truncate rounded-xl border border-muted/30 bg-muted/30 px-3 py-2 font-mono text-[10px] text-muted-foreground">
                  {saveToFolder}
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Other / Information Card */}
        <Card className="flex flex-col space-y-4 rounded-2xl border-muted/40 bg-muted/20 p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-muted/30 pb-2">
            <Info className="h-4 w-4 text-primary/80" />
            <h3 className="text-sm font-bold tracking-wide text-foreground">
              About & Support
            </h3>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between p-2">
              <span className="flex items-center gap-2 text-xs font-medium">
                <Info className="h-3.5 w-3.5 text-muted-foreground" />
                About ExLink
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAboutDialogOpen(true)}
                className="h-8 rounded-lg text-xs font-medium hover:bg-muted"
              >
                Open
              </Button>
            </div>
            <div className="flex items-center justify-between p-2">
              <span className="flex items-center gap-2 text-xs font-medium">
                <Heart className="h-3.5 w-3.5 text-muted-foreground" />
                Support ExLink
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 rounded-lg text-xs font-medium hover:bg-muted"
              >
                Donate
              </Button>
            </div>
            <div className="flex items-center justify-between p-2">
              <span className="flex items-center gap-2 text-xs font-medium">
                <Shield className="h-3.5 w-3.5 text-muted-foreground" />
                Privacy Policy
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 rounded-lg text-xs font-medium hover:bg-muted"
              >
                Open
              </Button>
            </div>

            <div className="my-2 border-t border-muted/30 pt-3">
              <div className="flex flex-col gap-2 p-1">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-medium">
                    <ArrowUpCircle className="h-3.5 w-3.5 text-muted-foreground" />
                    Software Update
                  </span>
                  {updateStatus === "idle" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCheckForUpdates}
                      className="h-8 rounded-lg text-xs font-medium hover:bg-muted"
                    >
                      Check
                    </Button>
                  )}
                  {updateStatus === "checking" && (
                    <span className="animate-pulse text-[10px] text-muted-foreground">
                      Checking...
                    </span>
                  )}
                  {updateStatus === "available" && (
                    <span className="animate-pulse text-[10px] font-medium text-primary">
                      New version found...
                    </span>
                  )}
                  {updateStatus === "downloading" && (
                    <span className="text-[10px] font-medium text-primary">
                      Downloading ({downloadPercent}%)
                    </span>
                  )}
                  {updateStatus === "downloaded" && (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={handleRestartAndInstall}
                      className="h-8 rounded-lg bg-emerald-600 text-xs font-medium text-white hover:bg-emerald-500"
                    >
                      Restart to Install
                    </Button>
                  )}
                  {updateStatus === "not-available" && (
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-muted-foreground">
                        Up to date
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCheckForUpdates}
                        className="h-7 w-7 rounded-lg p-0 hover:bg-muted"
                        title="Check again"
                      >
                        <RefreshCw className="h-3 w-3 text-muted-foreground" />
                      </Button>
                    </div>
                  )}
                  {updateStatus === "error" && (
                    <div className="flex items-center gap-2">
                      <span
                        className="max-w-[120px] truncate text-[10px] text-destructive"
                        title={updaterError}
                      >
                        Error
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCheckForUpdates}
                        className="h-7 w-7 rounded-lg p-0 hover:bg-muted"
                        title="Retry"
                      >
                        <RefreshCw className="h-3 w-3 text-muted-foreground" />
                      </Button>
                    </div>
                  )}
                </div>
                {updateStatus === "downloading" && (
                  <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{ width: `${downloadPercent}%` }}
                    />
                  </div>
                )}
                {updateVersion &&
                  (updateStatus === "available" ||
                    updateStatus === "downloading" ||
                    updateStatus === "downloaded") && (
                    <span className="text-[9px] leading-none text-muted-foreground">
                      Version v{updateVersion} is ready to download or install.
                    </span>
                  )}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Device Name Dialog */}
      <Dialog
        open={deviceNameDialogOpen}
        onOpenChange={setDeviceNameDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Device name</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <div className="flex justify-center">
              <button
                onClick={generateRandomName}
                className="rounded-lg bg-muted p-4 transition-colors hover:bg-muted/80"
                type="button"
              >
                <Dices className="h-8 w-8 text-primary" />
              </button>
            </div>
            <Input
              value={deviceNameDraft}
              onChange={(e) => setDeviceNameDraft(e.target.value)}
              placeholder="ExLink device name"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeviceNameDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={saveDeviceName}
              disabled={isSavingName || !deviceNameDraft.trim()}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* About ExLink Dialog */}
      <Dialog open={aboutDialogOpen} onOpenChange={setAboutDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>About ExLink</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center space-y-4 py-6">
            <LogoIcon size={80} />
            <div className="space-y-2 text-center">
              <h3 className="text-2xl font-bold">ExLink</h3>
              <p className="text-sm text-muted-foreground">Version 1.0.0</p>
              <p className="mt-4 text-sm text-muted-foreground">
                Seamless file transfer between desktop and mobile devices over
                local network.
              </p>
              <p className="text-sm text-muted-foreground">
                Created by Shakib Khan
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setAboutDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
