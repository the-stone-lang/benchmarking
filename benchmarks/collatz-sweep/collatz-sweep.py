import time

def collatz_steps(n):
    steps = 0
    val = n
    while val > 1:
        if val % 2 == 0:
            val = val // 2
        else:
            val = 3 * val + 1
        steps += 1
    return steps

N = 10000

start = time.perf_counter()

total = 0
for i in range(1, N + 1):
    total += collatz_steps(i)

elapsed = (time.perf_counter() - start) * 1000

print(f"collatz-sweep: {total}")
print(f"__time_ms: {elapsed:.6f}")
