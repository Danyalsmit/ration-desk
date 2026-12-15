export default function Home() {
  return (
    <main>
      <h1>Ration Desk</h1>

      <nav aria-label="Home menu">
        <a href="/families">Families</a>
        {" | "}
        <a href="/stocks">Stock</a>
        {" | "}
        <a href="/distribution">Distribution</a>
        {" | "}
        <a href="/report">Report</a>
      </nav>
    </main>
  );
}
