"""Integer Calls Benchmark - Python equivalent of integer-calls.stn"""
import time

def collatz_steps(n):
    val, steps = n, 0
    while val > 1:
        if val % 2 == 0:
            val = val // 2
        else:
            val = 3 * val + 1
        steps += 1
    return steps

def gcd(a, b):
    x, y = a, b
    while y > 0:
        x, y = y, x % y
    return x

def is_prime(n):
    if n < 2:
        return 0
    i = 2
    while i * i <= n:
        if n % i == 0:
            return 0
        i += 1
    return 1

def bench_integer_calls(n):
    total = 0
    for i in range(1, n + 1):
        c = collatz_steps(i)
        g = gcd(i, n - i + 1)
        p = is_prime(i)
        total += c + g + p
    return total

if __name__ == "__main__":
    N = 100000
    start = time.perf_counter()
    result = bench_integer_calls(N)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"integer-calls: {result}")
    print(f"__time_ms: {elapsed:.6f}")
