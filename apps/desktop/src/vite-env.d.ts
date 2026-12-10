/// <reference types="vite/client" />

interface Window {
  ipcRenderer: {
    on(
      channel: string,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      listener: (event: any, ...args: any[]) => void
    ): () => void
    off(channel: string): void
    send(channel: string, ...args: unknown[]): void
    invoke(channel: string, ...args: unknown[]): Promise<unknown>
  }
}
