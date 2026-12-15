"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  createRationDesk,
  getPackage,
  ITEMS,
  ITEM_UNITS,
  maskCnic,
} from "@/lib/ration-desk";
import type { Item, RationDesk } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const ITEM_LABELS: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

type PackageSize = ReturnType<typeof getPackage>["size"];

const SIZE_LABELS: Record<PackageSize, string> = {
  small: "Small",
  large: "Large",
};

type Slip = {
  number: string;
  name: string;
  cnic: string;
  area: string;
  date: string;
  size: PackageSize;
  package: Record<Item, number>;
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

function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export default function DistributionPage() {
  const deskRef = useRef<RationDesk | null>(null);
  const [stock, setStock] = useState<Record<Item, number> | null>(null);
  const [lowStock, setLowStock] = useState<Item[]>([]);
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  const [slip, setSlip] = useState<Slip | null>(null);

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
    setDate(today());
    showStock(getDesk());
  }, []);

  function handleCnicChange(event: ChangeEvent<HTMLInputElement>) {
    setCnic(event.target.value);
  }

  function handleDateChange(event: ChangeEvent<HTMLInputElement>) {
    setDate(event.target.value);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSlip(null);

    const desk = getDesk();
    const result = desk.distribute(cnic, date);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    saveData(desk.getData());
    showStock(desk);

    const family = desk.getFamily(cnic);
    if (family === undefined) {
      return;
    }

    setSlip({
      number: result.slip,
      name: family.name,
      cnic: maskCnic(family.cnic),
      area: family.area,
      date,
      size: getPackage(family.members).size,
      package: result.package,
    });
    setCnic("");
  }

  return (
    <main>
      <h1>Distribution</h1>

      <nav aria-label="Distribution menu">
        <a href="/families">Families</a>
        {" | "}
        <a href="/stocks">Stock</a>
        {" | "}
        <a href="/report">Report</a>
      </nav>

      <section>
        <h2>Give ration</h2>

        <form onSubmit={handleSubmit}>
          <p>
            <label htmlFor="cnic">CNIC</label>
            <br />
            <input
              id="cnic"
              name="cnic"
              type="text"
              placeholder="42101-1234567-1"
              value={cnic}
              onChange={handleCnicChange}
            />
          </p>

          <p>
            <label htmlFor="date">Date</label>
            <br />
            <input id="date" name="date" type="date" value={date} onChange={handleDateChange} />
          </p>

          <button type="submit">Give ration</button>
        </form>

        {error !== "" && <p role="alert">{error}</p>}
      </section>

      {slip !== null && (
        <section>
          <h2>Ration slip</h2>

          <table>
            <tbody>
              <tr>
                <th>Slip number</th>
                <td>{slip.number}</td>
              </tr>
              <tr>
                <th>Name</th>
                <td>{slip.name}</td>
              </tr>
              <tr>
                <th>CNIC</th>
                <td>{slip.cnic}</td>
              </tr>
              <tr>
                <th>Area</th>
                <td>{slip.area}</td>
              </tr>
              <tr>
                <th>Date</th>
                <td>{slip.date}</td>
              </tr>
              <tr>
                <th>Package</th>
                <td>{SIZE_LABELS[slip.size]}</td>
              </tr>
              {ITEMS.map((item) => (
                <tr key={item}>
                  <th>{ITEM_LABELS[item]}</th>
                  <td>
                    {slip.package[item]} {ITEM_UNITS[item]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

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
    </main>
  );
}
