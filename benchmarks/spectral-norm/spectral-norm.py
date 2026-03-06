"""Spectral Norm - Python equivalent of spectral-norm.stn"""
import math
import time

def spectral_norm(n, iterations):
    norm = 0
    for _ in range(iterations):
        s = 0.0
        for i in range(n):
            rs = 0.0
            for j in range(n):
                denom = ((i + j) * (i + j + 1)) // 2 + i + 1
                rs += 1.0 / denom
            s += rs * rs
        norm = math.sqrt(s)
    return norm

if __name__ == "__main__":
    N = 100
    start = time.perf_counter()
    result = spectral_norm(N, 10)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"spectral_norm: {result}")
    print(f"__time_ms: {elapsed:.6f}")
