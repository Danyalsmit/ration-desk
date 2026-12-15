"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import {
  AREAS,
  createRationDesk,
  ITEMS,
  ITEM_UNITS,
  maskCnic,
  monthlyReportCsv,
} from "@/lib/ration-desk";
import type { Area, Item, RationDesk } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const ITEM_LABELS: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

type ReportView = {
  familiesServed: number;
  byArea: Record<Area, number>;
  stockUsed: Record<Item, number>;
  notServed: { name: string; cnic: string }[];
};

function readSavedData(): unknown {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function currentMonth(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${now.getFullYear()}-${month}`;
}

export default function ReportPage() {
  const deskRef = useRef<RationDesk | null>(null);
  const [month, setMonth] = useState("");
  const [report, setReport] = useState<ReportView | null>(null);

  function getDesk(): RationDesk {
    if (deskRef.current === null) {
      deskRef.current = createRationDesk(readSavedData());
    }
    return deskRef.current;
  }

  function showReport(desk: RationDesk, selectedMonth: string): void {
    const next = desk.getMonthlyReport(selectedMonth);
    setReport({
      familiesServed: next.familiesServed,
      byArea: next.byArea,
      stockUsed: next.stockUsed,
      notServed: next.notServed.map((cnic) => {
        const family = desk.getFamily(cnic);
        return { name: family?.name ?? "Unknown family", cnic: maskCnic(cnic) };
      }),
    });
  }

  useEffect(() => {
    const monthNow = currentMonth();
    setMonth(monthNow);
    showReport(getDesk(), monthNow);
  }, []);

  function handleMonthChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.value;
    setMonth(selected);
    showReport(getDesk(), selected);
  }

  function downloadCsv(): void {
    if (month === "") {
      return;
    }

    const desk = getDesk();
    const csvReport = desk.getMonthlyReport(month);
    const families = csvReport.notServed.map((cnic) => {
      const family = desk.getFamily(cnic);
      return { cnic, name: family?.name ?? "Unknown family" };
    });
    const csv = monthlyReportCsv(month, csvReport, families);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `monthly-report-${month}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <main>
      <h1>Monthly report</h1>

      <nav aria-label="Report menu">
        <a href="/families">Families</a>
        {" | "}
        <a href="/stocks">Stock</a>
        {" | "}
        <a href="/distribution">Distribution</a>
      </nav>

      <section>
        <h2>Choose a month</h2>

        <form onSubmit={(event) => event.preventDefault()}>
          <p>
            <label htmlFor="month">Month</label>
            <br />
            <input id="month" name="month" type="month" value={month} onChange={handleMonthChange} />
          </p>
        </form>
      </section>

      {report === null ? (
        <p>Loading report…</p>
      ) : (
        <>
          <section>
            <h2>Summary</h2>
            <p>
              Families served: <strong>{report.familiesServed}</strong>
            </p>
            <button type="button" onClick={downloadCsv}>
              Download CSV
            </button>
          </section>

          <section>
            <h2>Families served by area</h2>

            <table>
              <thead>
                <tr>
                  <th>Area</th>
                  <th>Families served</th>
                </tr>
              </thead>
              <tbody>
                {AREAS.map((area) => (
                  <tr key={area}>
                    <td>{area}</td>
                    <td>{report.byArea[area]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section>
            <h2>Stock used</h2>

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
                    <td>{report.stockUsed[item]}</td>
                    <td>{ITEM_UNITS[item]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section>
            <h2>Families not served</h2>

            {report.notServed.length === 0 ? (
              <p>Every eligible family got ration this month.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>CNIC</th>
                  </tr>
                </thead>
                <tbody>
                  {report.notServed.map((row, index) => (
                    <tr key={index}>
                      <td>{row.name}</td>
                      <td>{row.cnic}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
    </main>
  );
}
