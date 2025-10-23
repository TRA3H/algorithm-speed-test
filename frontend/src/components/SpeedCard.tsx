import { useState } from "react";
import { benchmark } from "../lib/api";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

export default function SpeedCard() {
    const [algo, setAlgo] = useState<"quicksort"|"mergesort"|"heapsort">("quicksort");
    const [n, setN] = useState(100000);
    const [order, setOrder] = useState<"random"|"sorted"|"reversed">("random");
    const [runs, setRuns] = useState(5);
    const [comparePy, setComparePy] = useState(true)
    const [rows, setRows] = useState<{run:number; cpp_us:number; py_us?:number}[]>([]);
    const [checksum, setChecksum] = useState<number|undefined>();
    const [loading, setLoading] = useState(false);

    const disabled = loading || n < 10 || runs < 1;

    async function go() {
        setLoading(true);
        try {
        const res = await benchmark({ algo, n, order, runs, compare_python_sorted: comparePy });
        const data = res.times_us.map((t:number, i:number) => ({
            run: i+1, cpp_us: t, py_us: res.python_sorted_us?.[i]
        }));
        setRows(data);
        setChecksum(res.checksum);
        } finally { setLoading(false); }
    }

    const chartData = rows.map(r => ({ run: r.run, "C++ (µs)": r.cpp_us, "Python sorted (µs)": r.py_us }));

    return (
        <div style={{maxWidth: 760, margin: "2rem auto", padding: 16}}>
        <h2>Algorithm Speed Test</h2>

        <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:12}}>
            <label>Algorithm
            <select value={algo} onChange={e=>setAlgo(e.target.value as any)}>
                <option>quicksort</option><option>mergesort</option><option>heapsort</option>
            </select>
            </label>
            <label>Array size
            <input type="number" value={n} onChange={e=>setN(parseInt(e.target.value||"0"))}/>
            </label>
            <label>Order
            <select value={order} onChange={e=>setOrder(e.target.value as any)}>
                <option>random</option><option>sorted</option><option>reversed</option>
            </select>
            </label>
            <label>Runs
            <input type="number" value={runs} onChange={e=>setRuns(parseInt(e.target.value||"1"))}/>
            </label>
            <label style={{gridColumn:"1 / -1"}}>
            <input type="checkbox" checked={comparePy} onChange={e=>setComparePy(e.target.checked)}/>
            &nbsp;Compare with Python’s <code>sorted()</code>
            </label>
        </div>

        <button onClick={go} disabled={disabled} style={{marginTop:12}}>
            {loading ? "Running..." : "Run Benchmark"}
        </button>

        {rows.length > 0 && (
            <>
            <div style={{marginTop:16}}>
                <LineChart width={720} height={340} data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="run" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="C++ (µs)" />
                {rows[0].py_us !== undefined && <Line type="monotone" dataKey="Python sorted (µs)" />}
                </LineChart>
            </div>
            <div style={{marginTop:8, fontSize:12}}>Checksum: {checksum}</div>
            </>
        )}
        </div>
    );
}