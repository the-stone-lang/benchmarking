"""Sum of Squares - Python equivalent of sum-of-squares.stn"""
import time

def sum_of_squares(n):
    s = 0
    for i in range(1, n + 1):
        s += i * i
    return s

if __name__ == "__main__":
    N = 10000000
    start = time.perf_counter()
    result = sum_of_squares(N)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"sum_sq: {result}")
    print(f"__time_ms: {elapsed:.6f}")
