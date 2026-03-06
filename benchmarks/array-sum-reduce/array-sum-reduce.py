"""Array Sum-Reduce - Python equivalent of array-sum-reduce.stn"""
import time

def array_sum_reduce(n):
    arr = [(i * 7 + 13) % 1000 for i in range(n)]
    total = sum(x * x for x in arr)
    return total

if __name__ == "__main__":
    N = 100000
    start = time.perf_counter()
    result = array_sum_reduce(N)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"array-sum-reduce: {result}")
    print(f"__time_ms: {elapsed:.6f}")
