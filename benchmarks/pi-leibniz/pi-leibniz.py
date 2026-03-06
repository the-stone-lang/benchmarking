"""Pi via Leibniz Series - Python equivalent of pi-leibniz.stn"""
import time

def pi_leibniz(n):
    s = 0.0
    for i in range(n):
        term = 1.0 / (2 * i + 1)
        sign = 1.0 if i % 2 == 0 else -1.0
        s += sign * term
    return s * 4

if __name__ == "__main__":
    N = 5000000
    start = time.perf_counter()
    result = pi_leibniz(N)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"pi-leibniz: {result}")
    print(f"__time_ms: {elapsed:.6f}")
