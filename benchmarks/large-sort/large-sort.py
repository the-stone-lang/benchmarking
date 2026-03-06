"""Large Sort - Python equivalent of large-sort.stn"""
import time

def large_sort(n):
    data = [(i * 1103515245 + 12345) % 2147483648 for i in range(n)]
    sorted_data = sorted(data)
    checksum = sum(sorted_data[i] for i in range(100))
    return checksum

if __name__ == "__main__":
    N = 50000
    start = time.perf_counter()
    result = large_sort(N)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"large-sort: {result}")
    print(f"__time_ms: {elapsed:.6f}")
