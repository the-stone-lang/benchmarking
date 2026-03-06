import time

N = 50

n = N
# Build matrices
a = [[(i * n + j) % 97 + 1 for j in range(n)] for i in range(n)]
b = [[(j * n + i) % 53 + 1 for j in range(n)] for i in range(n)]

start = time.perf_counter()

# Multiply and sum
total = 0
for i in range(n):
    for j in range(n):
        dot = 0
        for k in range(n):
            dot += a[i][k] * b[k][j]
        total += dot

elapsed = (time.perf_counter() - start) * 1000

print(f"matrix-multiply: {total}")
print(f"__time_ms: {elapsed:.6f}")
