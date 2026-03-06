"""Function Call Overhead - Python equivalent of function-calls.stn"""
import time

def add(a, b):
    return a + b

def mul(a, b):
    return a * b

def compute(x):
    return add(mul(x, x), mul(add(x, 1), add(x, 2)))

def call_overhead(n):
    s = 0
    for i in range(n):
        s += compute(i)
    return s

if __name__ == "__main__":
    N = 500000
    start = time.perf_counter()
    result = call_overhead(N)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"calls: {result}")
    print(f"__time_ms: {elapsed:.6f}")
