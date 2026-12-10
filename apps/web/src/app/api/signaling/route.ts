import { NextRequest, NextResponse } from "next/server"

interface Peer {
  id: string
  name: string
  lastSeen: number
}

interface Signal {
  from: string
  to: string
  type: string
  data: any
}

// In-memory data store for local network signaling (persistent across next dev server lifetimes)
const activePeers = new Map<string, Peer>()
const signalQueues = new Map<string, Signal[]>()

// Cleanup inactive peers that have not polled for 6 seconds
const CLEANUP_TIMEOUT = 6000

const performCleanup = () => {
  const now = Date.now()
  for (const [id, peer] of activePeers.entries()) {
    if (now - peer.lastSeen > CLEANUP_TIMEOUT) {
      activePeers.delete(id)
      signalQueues.delete(id)
      console.log(`[Signaling] Cleaned up inactive peer: ${peer.name} (${id})`)
    }
  }
}

export async function GET(request: NextRequest) {
  performCleanup()

  const { searchParams } = new URL(request.url)
  const peerId = searchParams.get("id")

  if (!peerId) {
    return NextResponse.json({ error: "Missing peer ID" }, { status: 400 })
  }

  // Update peer heartbeat activity timestamp
  const peer = activePeers.get(peerId)
  if (peer) {
    peer.lastSeen = Date.now()
  }

  // Retrieve queued signals for this peer
  const queuedSignals = signalQueues.get(peerId) || []
  signalQueues.set(peerId, []) // Clear queue upon retrieval

  // Retrieve list of all other active local network browser peers
  const otherPeers = Array.from(activePeers.values()).filter(
    (p) => p.id !== peerId
  )

  return NextResponse.json({
    signals: queuedSignals,
    peers: otherPeers,
  })
}

export async function POST(request: NextRequest) {
  performCleanup()

  try {
    const body = await request.json()
    const { action, id, name, from, to, type, data } = body

    // 1. Peer registration
    if (action === "register") {
      if (!id || !name) {
        return NextResponse.json(
          { error: "Missing peer details" },
          { status: 400 }
        )
      }
      activePeers.set(id, { id, name, lastSeen: Date.now() })
      if (!signalQueues.has(id)) {
        signalQueues.set(id, [])
      }
      console.log(`[Signaling] Registered peer: ${name} (${id})`)
      return NextResponse.json({ success: true })
    }

    // 2. Peer de-registration
    if (action === "deregister") {
      if (!id) {
        return NextResponse.json({ error: "Missing peer ID" }, { status: 400 })
      }
      activePeers.delete(id)
      signalQueues.delete(id)
      console.log(`[Signaling] Gracefully de-registered peer: (${id})`)
      return NextResponse.json({ success: true })
    }

    // 3. Dispatch Signal (Offer / Answer / ICE Candidate)
    if (action === "send-signal") {
      if (!from || !to || !type || !data) {
        return NextResponse.json(
          { error: "Missing signal components" },
          { status: 400 }
        )
      }

      const targetQueue = signalQueues.get(to)
      if (targetQueue) {
        targetQueue.push({ from, to, type, data })
        console.log(`[Signaling] Signal routed: ${from} -> ${to} (${type})`)
        return NextResponse.json({ success: true })
      } else {
        return NextResponse.json(
          { error: "Target peer offline" },
          { status: 404 }
        )
      }
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 500 })
  }
}
