import type { Order, OrderStatus } from "@/types/domain/order"

// TODO: implement.
//
// Primary: subscribe to the socket's "order:updated" event.
// Fallback: poll GET /api/orders/:orderId on an interval when the socket
// is disconnected. Whichever fires first updates the screen.
//
// NOTE: the BE does not currently emit "order:updated" —
// BE/src/controllers/order.controller.ts has zero .emit() calls. Until the
// BE change lands, only the polling path works.

export interface UseOrderStatusResult {
    order: Order | null
    status: OrderStatus | null
    loading: boolean
    error: string | undefined
    refresh: () => Promise<void>
}

export const useOrderStatus = (orderId: string): UseOrderStatusResult => {
    void orderId

    throw new Error("not implemented")
}
