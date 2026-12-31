export type SeaBoat = HarborBoat & { toX: number; toY: number; toH: number; honks: number }

const DOCK_REACH = 7.6
const PING_EVERY = 25_000
const KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0],
}

const turn = (from: number, to: number, k: number) => {
  const d = Math.atan2(Math.sin(to - from), Math.cos(to - from))
  return from + d * k
}

function playHorn() {
  const audio = new AudioContext()
  const gain = audio.createGain()
  gain.connect(audio.destination)
  gain.gain.setValueAtTime(0.0001, audio.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.09, audio.currentTime + 0.06)
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.7)
  for (const hz of [185, 233]) {
    const tone = audio.createOscillator()
    tone.type = 'triangle'
    tone.frequency.value = hz
    tone.connect(gain)
    tone.start()
    tone.stop(audio.currentTime + 0.7)
  }
  setTimeout(() => audio.close(), 900)
}

export function useHarbor() {
  const boats = reactive<Record<string, SeaBoat>>({})
  const you = ref<string | null>(null)
  const steering = ref(false)
  const target = ref<Point | null>(null)
  const hornReady = ref(true)
  const me = computed(() => (you.value ? boats[you.value] : undefined))
  const count = computed(() => Object.keys(boats).length)

  const dock = computed(() => {
    const b = me.value
    if (!b) return undefined
    return [CORE, ...ISLANDS].filter((i) => i.to)
      .map((i) => ({ island: i, d: Math.hypot(b.x - i.x, b.y - i.y) }))
      .filter((i) => i.d < DOCK_REACH)
      .sort((p, q) => p.d - q.d)[0]?.island
  })

  let socket: WebSocket | undefined
  let retry: ReturnType<typeof setTimeout> | undefined
  let attempts = 0
  let closed = false
  let route: Point[] = []
  const held = new Set<string>()

  const send = (m: ClientMessage) => {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(m))
  }
  const launch = (b: HarborBoat) => {
    boats[b.id] = { ...b, toX: b.x, toY: b.y, toH: b.h, honks: 0 }
  }
  const clear = () => {
    for (const id of Object.keys(boats)) delete boats[id]
    you.value = null
    route = []
    target.value = null
  }

  function receive(m: ServerMessage) {
    if (m.t === 'hi') {
      clear()
      m.boats.forEach(launch)
      you.value = m.you
      attempts = 0
    } else if (m.t === 'full') closed = true
    else if (m.t === 'join') launch(m.boat)
    else if (m.t === 'leave') delete boats[m.id]
    else {
      const boat = boats[m.id]
      if (!boat) return
      if (m.t === 'horn') boat.honks++
      else Object.assign(boat, { toX: m.x, toY: m.y, toH: m.h })
    }
  }

  function connect() {
    socket = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/_ws/harbor`)
    socket.onmessage = (e) => receive(JSON.parse(e.data))
    socket.onclose = () => {
      clear()
      steering.value = false
      if (!closed) retry = setTimeout(connect, Math.min(30_000, 1000 * 2 ** attempts++))
    }
  }

  let sentAt = 0
  let sent = ''
  const { pause, resume } = useRafFn(
    ({ delta, timestamp }) => {
      const dt = Math.min(delta, 100) / 1000
      for (const b of Object.values(boats)) {
        if (b.id === you.value) continue
        const k = Math.min(1, dt * 7)
        if (Math.abs(b.toX - b.x) + Math.abs(b.toY - b.y) > 0.002) {
          b.x += (b.toX - b.x) * k
          b.y += (b.toY - b.y) * k
        }
        if (Math.abs(b.toH - b.h) > 0.01) b.h = turn(b.h, b.toH, k)
      }

      const b = me.value
      if (!b) return
      let dx = 0
      let dy = 0
      let reach = SPEED * dt
      if (held.size) {
        let sx = 0
        let sy = 0
        for (const key of held) {
          sx += KEYS[key]![0]
          sy += KEYS[key]![1]
        }
        // Screen directions to ground directions, inverse of iso().
        dx = sx + sy
        dy = sy - sx
      } else if (route.length) {
        const [tx, ty] = route[0]!
        dx = tx - b.x
        dy = ty - b.y
        if (Math.hypot(dx, dy) <= reach) {
          reach = Math.hypot(dx, dy)
          route.shift()
          if (!route.length) target.value = null
        }
      }
      const length = Math.hypot(dx, dy)
      if (length > 0) {
        const [x, y] = step([b.x, b.y], (dx / length) * reach, (dy / length) * reach)
        b.x = x
        b.y = y
        b.h = turn(b.h, Math.atan2(dy, dx), Math.min(1, dt * 8))
      }

      if (timestamp - sentAt < SEND_EVERY) return
      const now = { t: 'move' as const, x: +b.x.toFixed(2), y: +b.y.toFixed(2), h: +b.h.toFixed(2) }
      const key = JSON.stringify(now)
      if (key === sent) return
      sent = key
      sentAt = timestamp
      send(now)
    },
    { immediate: false },
  )

  function sailTo(p: Point) {
    const b = me.value
    if (!b) return
    route = findRoute([b.x, b.y], p)
    target.value = route.at(-1) ?? null
    steering.value = true
  }

  function honk() {
    const b = me.value
    if (!b || !hornReady.value) return
    b.honks++
    send({ t: 'horn' })
    playHorn()
    hornReady.value = false
    setTimeout(() => (hornReady.value = true), HORN_COOLDOWN)
  }

  const release = () => {
    steering.value = false
    held.clear()
  }

  useEventListener('keydown', (e: KeyboardEvent) => {
    if (!steering.value || !me.value || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === 'Escape') return release()
    if (!KEYS[e.code]) return
    e.preventDefault()
    held.add(e.code)
    route = []
    target.value = null
  })
  useEventListener('keyup', (e: KeyboardEvent) => held.delete(e.code))
  useEventListener('blur', () => held.clear())
  useIntervalFn(() => send({ t: 'ping' }), PING_EVERY)

  onMounted(() => {
    connect()
    resume()
  })
  onBeforeUnmount(() => {
    closed = true
    clearTimeout(retry)
    pause()
    socket?.close()
  })

  return { boats, me, count, dock, target, steering, hornReady, sailTo, honk, release }
}

export type HarborControls = ReturnType<typeof useHarbor>
