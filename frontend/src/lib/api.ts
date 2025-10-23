import axios from "axios";

export type BenchmarkRequest = {
    algo: "quicksort" | "mergesort" | "heapsort" ;
    n: number;
    order: "random" | "sorted" | "reversed" ;
    runs: number;
    compare_python_sorted: boolean;
};

const API_BASE = "http://127.0.0.1:8000";

export async function benchmark(req: BenchmarkRequest) {
  const url = `${API_BASE}/benchmark`;
  const { data } = await axios.post(url, req);
  return data as {
    algo: string; n: number; order: string; runs: number;
    times_us: number[]; checksum: number; python_sorted_us?: number[];
  };
}