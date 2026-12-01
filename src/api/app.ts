import express from "express";
import type { Express } from "express";
import type { ErrorCode, Order, OrderLine } from "./types";
import { createStore } from "./store";

export function createApp(store: Map<string, Order> = createStore()): Express {
  const app = express();

  app.patch<
    { orderId: string; lineId: string },
    Order | { error: ErrorCode },
    unknown
  >(
    "/orders/:orderId/lines/:lineId",
    express.json({ strict: false }),
    (req, res): void => {
      const order: Order | undefined = store.get(req.params.orderId);
      const line: OrderLine | undefined = order?.lines.find(
        (candidate: OrderLine): boolean => candidate.id === req.params.lineId,
      );
      if (!order || !line) {
        res.status(404).json({ error: "NOT_FOUND" });
        return;
      }

      if (order.status !== "draft") {
        res.status(409).json({ error: "ORDER_NOT_EDITABLE" });
        return;
      }

      const body: unknown = req.body;
      const quantity: unknown =
        typeof body === "object" && body !== null && "quantity" in body
          ? body.quantity
          : undefined;
      if (
        typeof quantity !== "number" ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 999
      ) {
        res.status(422).json({ error: "INVALID_QUANTITY" });
        return;
      }

      if (quantity % line.packSize !== 0) {
        res.status(422).json({ error: "NOT_PACK_MULTIPLE" });
        return;
      }

      const lines: OrderLine[] = order.lines.map(
        (candidate: OrderLine): OrderLine =>
          candidate === line ? { ...candidate, quantity } : candidate,
      );
      const totalCents: number = lines.reduce(
        (total: number, item: OrderLine): number =>
          total + item.quantity * item.unitPriceCents,
        0,
      );
      const updatedOrder: Order = { ...order, lines, totalCents };
      store.set(req.params.orderId, updatedOrder);
      res.status(200).json(updatedOrder);
    },
  );

  app.use(express.json());

  app.get("/orders/:orderId", (req, res) => {
    const order = store.get(req.params.orderId);
    if (!order) {
      res.status(404).json({ error: "NOT_FOUND" });
      return;
    }
    res.json(order);
  });

  return app;
}
