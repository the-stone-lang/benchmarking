"""Binary Trees - Python equivalent of binary-trees.stn"""
import time

def make_tree(depth):
    s = 1
    for _ in range(depth):
        s = s * 2 + 1
    return s

def bench_trees(max_depth):
    total = 0
    d = 4
    while d <= max_depth:
        iterations = 2 ** (max_depth - d)
        subtotal = 0
        for _ in range(iterations):
            subtotal += make_tree(d)
        total += subtotal
        d += 2
    return total

if __name__ == "__main__":
    N = 18
    start = time.perf_counter()
    result = bench_trees(N)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"binary-trees: {result}")
    print(f"__time_ms: {elapsed:.6f}")
