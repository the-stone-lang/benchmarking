"""Sieve of Eratosthenes - Python equivalent of sieve.stn"""
import time

def sieve_count(limit):
    count = 0
    for n in range(2, limit + 1):
        prime = True
        d = 2
        while d * d <= n:
            if n % d == 0:
                prime = False
                break
            d += 1
        if prime:
            count += 1
    return count

if __name__ == "__main__":
    N = 50000
    start = time.perf_counter()
    result = sieve_count(N)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"sieve: {result}")
    print(f"__time_ms: {elapsed:.6f}")
