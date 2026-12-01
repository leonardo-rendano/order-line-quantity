import { useEffect, useState } from "react";
import type { ChangeEvent, ReactElement } from "react";
import type { OrderLine } from "../api/types";

export type SaveResult =
  | { ok: true; line?: OrderLine }
  | { ok: false; error: string };

interface Props {
  line: OrderLine;
  onSave: (quantity: number) => Promise<SaveResult>;
}

type SaveState =
  | { status: "idle" | "saving" | "saved" }
  | { status: "error"; message: string };

const fallbackError: string = "Something went wrong. Please try again.";

function getErrorMessage(error: string, packSize: number): string {
  switch (error) {
    case "INVALID_QUANTITY":
      return "Enter a whole number from 1 to 999.";
    case "NOT_PACK_MULTIPLE":
      return `Quantity must be a multiple of ${packSize}.`;
    case "ORDER_NOT_EDITABLE":
      return "This order can no longer be changed.";
    default:
      return fallbackError;
  }
}

export function QuantityEditor({ line, onSave }: Props): ReactElement {
  const [quantity, setQuantity] = useState<string>(String(line.quantity));
  const [saveState, setSaveState] = useState<SaveState>({ status: "idle" });

  async function save(): Promise<void> {
    setSaveState({ status: "saving" });
    try {
      const result: SaveResult = await onSave(quantity === "" ? Number.NaN : Number(quantity));
      if (result.ok) {
        setSaveState({ status: "saved" });
      } else {
        setSaveState({ status: "error", message: getErrorMessage(result.error, line.packSize) });
      }
    } catch {
      setSaveState({ status: "error", message: fallbackError });
    }
  }

 
  return (
    <div>
      <p>{line.description}</p>
      <label>
        Quantity
        <input
          type="number"
          value={quantity}
          onChange={(event: ChangeEvent<HTMLInputElement>): void => setQuantity(event.currentTarget.value)}
        />
      </label>
      <button type="button" disabled={saveState.status === "saving"} onClick={save}>
        Save
      </button>
      {saveState.status === "error" && <p role="alert">{saveState.message}</p>}
      {saveState.status === "saved" && <p role="status">Saved</p>}
    </div>
  );
}
