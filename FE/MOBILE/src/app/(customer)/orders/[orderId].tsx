// TODO: implement order detail + live status screen.
//   GET /api/orders/:orderId for the initial render.
//   Status updates: primary = the socket's "order:updated" event,
//   fallback = polling GET /api/orders/:orderId on an interval.
//   See hooks/useOrderStatus.ts. The BE does not emit "order:updated" yet.

export default function OrderDetailScreen() {
    return null
}
