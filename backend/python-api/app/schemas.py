from pydantic import BaseModel, Field
from typing import List, Optional

class BenchmarkRequest(BaseModel):
    algo: str = Field(pattern="^(quicksort|mergesort|heapsort)$")
    n: int = Field(ge=10, le=2_000_000)
    order: str = Field(pattern="^(random|sorted|reversed)$")
    runs: int = Field(ge=1, le=20)
    compare_python_sorted: bool = False

class BenchmarkResponse(BaseModel):
    algo: str
    n: int
    order: str
    runs: int
    times_us: List[int]
    checksum: int
    python_sorted_us: Optional[List[int]] = None
