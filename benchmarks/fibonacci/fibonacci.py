"""Fibonacci Sequence - Python equivalent of fibonacci.stn"""
import time

def fibonacci(n):
    a, b = 0.0, 1.0
    for _ in range(n):
        a, b = b, a + b
    return a

if __name__ == "__main__":
    N = 500000
    start = time.perf_counter()
    result = fibonacci(N)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"fibonacci: {result}")
    print(f"__time_ms: {elapsed:.6f}")
