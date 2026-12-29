import type { ServerMessage } from '../../../shared/utils/harbor'

const TOPIC = 'harbor'
const harbor = new Harbor()
const peers = new Map<string, { close: () => void }>()
const say = (m: ServerMessage) => JSON.stringify(m)

setInterval(() => {
  for (const id of harbor.silent(Date.now())) peers.get(id)?.close()
}, 30_000).unref()

export default defineWebSocketHandler({
  // Browsers always send Origin. Refusing other sites keeps them from sailing with our visitors.
  upgrade(request) {
    const origin = request.headers.get('origin')
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
    if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return new Response(null, { status: 403 })
  },

  open(peer) {
    const boat = harbor.join(peer.id, Date.now())
    if (!boat) {
      peer.send(say({ t: 'full' }))
      peer.close()
      return
    }
    peers.set(peer.id, peer)
    peer.send(say({ t: 'hi', you: boat.id, boats: harbor.list() }))
    peer.subscribe(TOPIC)
    peer.publish(TOPIC, say({ t: 'join', boat }))
  },

  message(peer, message) {
    const parsed = parseMessage(message.text())
    const news = parsed && harbor.receive(peer.id, parsed, Date.now())
    if (news) peer.publish(TOPIC, say(news))
  },

  close(peer) {
    peers.delete(peer.id)
    if (harbor.leave(peer.id)) peer.publish(TOPIC, say({ t: 'leave', id: peer.id }))
  },
})
