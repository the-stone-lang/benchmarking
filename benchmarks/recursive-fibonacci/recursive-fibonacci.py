"""Recursive Fibonacci - Python equivalent of recursive-fibonacci.stn"""
import time

def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)

if __name__ == "__main__":
    N = 35
    start = time.perf_counter()
    result = fib(N)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"recursive-fibonacci: {result}")
    print(f"__time_ms: {elapsed:.6f}")
