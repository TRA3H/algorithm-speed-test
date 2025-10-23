from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .schemas import BenchmarkRequest, BenchmarkResponse
import time, random

# Import the compiled C++ extension that you built and copied here
from . import algorithms

app = FastAPI(title="Algo Speed Test")

# Allow the Vite dev server to call our API during development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def make_data(n: int, order: str):
    arr = list(range(n))
    if order == "random":
        random.Random(42).shuffle(arr)
    elif order == "reversed":
        arr.reverse()
    return arr

@app.post("/benchmark", response_model=BenchmarkResponse)
def run_benchmark(req: BenchmarkRequest):
    # Run the C++ benchmark
    cpp_res = algorithms.benchmark(req.algo, req.n, req.order, req.runs)

    # Optional: time Python's sorted() for comparison
    py_times = None
    if req.compare_python_sorted:
        py_times = []
        for _ in range(req.runs):
            data = make_data(req.n, req.order)
            t0 = time.perf_counter()
            _ = sorted(data)
            t1 = time.perf_counter()
            py_times.append(int((t1 - t0) * 1e6))

    return BenchmarkResponse(
        algo=cpp_res["algo"],
        n=cpp_res["n"],
        order=cpp_res["order"],
        runs=cpp_res["runs"],
        times_us=list(cpp_res["times_us"]),
        checksum=int(cpp_res["checksum"]),
        python_sorted_us=py_times
    )
