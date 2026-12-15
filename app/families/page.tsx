"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { AREAS, createRationDesk } from "@/lib/ration-desk";
import type { RationDesk, Status } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const STATUS_LABELS: Record<Status, string> = {
  eligible: "eligible",
  review: "review",
  not_eligible: "not eligible",
};

type FormValues = {
  name: string;
  cnic: string;
  phone: string;
  area: string;
  members: string;
  income: string;
};

const EMPTY_FORM: FormValues = {
  name: "",
  cnic: "",
  phone: "",
  area: "",
  members: "",
  income: "",
};

type FamilyRow = ReturnType<RationDesk["getFamilyList"]>[number];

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

function toNumber(value: string): number {
  return value.trim() === "" ? Number.NaN : Number(value);
}

export default function FamiliesPage() {
  const deskRef = useRef<RationDesk | null>(null);
  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [error, setError] = useState("");
  const [savedStatus, setSavedStatus] = useState<Status | null>(null);
  const [rows, setRows] = useState<FamilyRow[]>([]);

  useEffect(() => {
    setRows(getDesk().getFamilyList());
  }, []);

  function getDesk(): RationDesk {
    if (deskRef.current === null) {
      deskRef.current = createRationDesk(readSavedData());
    }
    return deskRef.current;
  }

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = getDesk().registerFamily({
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: toNumber(form.members),
      income: toNumber(form.income),
    });

    if (!result.ok) {
      setError(result.error);
      setSavedStatus(null);
      return;
    }

    saveData(getDesk().getData());
    setError("");
    setSavedStatus(result.status);
    setRows(getDesk().getFamilyList());
  }

  return (
    <main>
      <h1>Families</h1>

      <nav aria-label="Families menu">
        <a href="#register">Register family</a>
        {" | "}
        <a href="#family-list">Family list</a>
        {" | "}
        <a href="/report">Report</a>
      </nav>

      <form id="register" onSubmit={handleSubmit}>
        <p>
          <label htmlFor="name">Name of the head of the family</label>
          <br />
          <input id="name" name="name" type="text" value={form.name} onChange={handleChange} />
        </p>

        <p>
          <label htmlFor="cnic">CNIC</label>
          <br />
          <input
            id="cnic"
            name="cnic"
            type="text"
            placeholder="42101-1234567-1"
            value={form.cnic}
            onChange={handleChange}
          />
        </p>

        <p>
          <label htmlFor="phone">Phone</label>
          <br />
          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder="03001234567"
            value={form.phone}
            onChange={handleChange}
          />
        </p>

        <p>
          <label htmlFor="area">Area</label>
          <br />
          <select id="area" name="area" value={form.area} onChange={handleChange}>
            <option value="">Choose an area</option>
            {AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </p>

        <p>
          <label htmlFor="members">Members</label>
          <br />
          <input
            id="members"
            name="members"
            type="number"
            value={form.members}
            onChange={handleChange}
          />
        </p>

        <p>
          <label htmlFor="income">Monthly income of the family (Rs)</label>
          <br />
          <input
            id="income"
            name="income"
            type="number"
            value={form.income}
            onChange={handleChange}
          />
        </p>

        <button type="submit">Register family</button>
      </form>

      {error !== "" && <p role="alert">{error}</p>}

      {savedStatus !== null && (
        <p role="status">Family saved. Status: {STATUS_LABELS[savedStatus]}.</p>
      )}

      <section id="family-list">
        <h2>Registered families</h2>

        {rows.length === 0 ? (
          <p>No families registered yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>CNIC</th>
                <th>Area</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.cnic}>
                  <td>{row.name}</td>
                  <td>{row.cnic}</td>
                  <td>{row.area}</td>
                  <td>{STATUS_LABELS[row.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
