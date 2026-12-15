"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { createRationDesk, getPackage, ITEMS, ITEM_UNITS } from "@/lib/ration-desk";
import type { Item, RationDesk } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const ITEM_LABELS: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

const PACKAGE_ROWS = [
  { name: "Small", familySize: "1 to 4 members", package: getPackage(4) },
  { name: "Large", familySize: "5 or more members", package: getPackage(5) },
] as const;

type FormValues = {
  item: string;
  quantity: string;
};

const EMPTY_FORM: FormValues = {
  item: "",
  quantity: "",
};

function readSavedData(): unknown {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function saveData(data: unknown): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // If the browser refuses storage, the desk still works for this visit.
  }
}

function toQuantity(value: string): number {
  return value.trim() === "" ? Number.NaN : Number(value);
}

export default function StocksPage() {
  const deskRef = useRef<RationDesk | null>(null);
  const [stock, setStock] = useState<Record<Item, number> | null>(null);
  const [lowStock, setLowStock] = useState<Item[]>([]);
  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [error, setError] = useState("");

  function getDesk(): RationDesk {
    if (deskRef.current === null) {
      deskRef.current = createRationDesk(readSavedData());
    }
    return deskRef.current;
  }

  function showStock(desk: RationDesk): void {
    setStock(desk.getStock());
    setLowStock(desk.getLowStockItems());
  }

  useEffect(() => {
    showStock(getDesk());
  }, []);

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const desk = getDesk();
    const result = desk.addStock(form.item, toQuantity(form.quantity));

    if (!result.ok) {
      setError(result.error);
      return;
    }

    saveData(desk.getData());
    setError("");
    setForm((current) => ({ ...current, quantity: "" }));
    showStock(desk);
  }

  return (
    <main>
      <h1>Stock</h1>

      <nav aria-label="Stock menu">
        <a href="/stocks">Stock</a>
        {" | "}
        <a href="/distribution">Distribution</a>
        {" | "}
        <a href="/report">Report</a>
      </nav>

      <section>
        <h2>Add stock</h2>

        <form onSubmit={handleSubmit}>
          <p>
            <label htmlFor="item">Item</label>
            <br />
            <select id="item" name="item" value={form.item} onChange={handleChange}>
              <option value="">Choose an item</option>
              {ITEMS.map((item) => (
                <option key={item} value={item}>
                  {ITEM_LABELS[item]}
                </option>
              ))}
            </select>
          </p>

          <p>
            <label htmlFor="quantity">Quantity</label>
            <br />
            <input
              id="quantity"
              name="quantity"
              type="number"
              value={form.quantity}
              onChange={handleChange}
            />
          </p>

          <button type="submit">Add stock</button>
        </form>

        {error !== "" && <p role="alert">{error}</p>}
      </section>

      <section>
        <h2>Current stock</h2>

        {stock === null ? (
          <p>Loading stock…</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Quantity</th>
                <th>Unit</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => (
                <tr key={item}>
                  <td>{ITEM_LABELS[item]}</td>
                  <td>{stock[item]}</td>
                  <td>{ITEM_UNITS[item]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {stock !== null && (
        <section>
          <h2>Low stock</h2>

          {lowStock.length === 0 ? (
            <p>All items have enough stock.</p>
          ) : (
            <p role="alert">
              Low stock: {lowStock.map((item) => ITEM_LABELS[item]).join(", ")}.
            </p>
          )}
        </section>
      )}

      <section>
        <h2>Ration packages</h2>

        <table>
          <thead>
            <tr>
              <th>Package</th>
              <th>Family size</th>
              {ITEMS.map((item) => (
                <th key={item}>
                  {ITEM_LABELS[item]} ({ITEM_UNITS[item]})
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PACKAGE_ROWS.map((row) => (
              <tr key={row.name}>
                <td>{row.name}</td>
                <td>{row.familySize}</td>
                {ITEMS.map((item) => (
                  <td key={item}>{row.package.items[item]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
