"""Harmonic Series - Python equivalent of harmonic.stn"""
import time

def harmonic(n):
    s = 0.0
    for i in range(1, n + 1):
        s += 1.0 / i
    return s

if __name__ == "__main__":
    N = 1000000
    start = time.perf_counter()
    result = harmonic(N)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"harmonic: {result}")
    print(f"__time_ms: {elapsed:.6f}")
