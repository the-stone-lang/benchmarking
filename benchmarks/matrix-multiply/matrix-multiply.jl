N = 50

# Build matrices
a = [(i * N + j) % 97 + 1 for i in 0:N-1, j in 0:N-1]
b = [(j * N + i) % 53 + 1 for i in 0:N-1, j in 0:N-1]

# Warmup
function matmul_sum(a, b, n)
    total = 0
    for i in 1:n
        for j in 1:n
            dot = 0
            for k in 1:n
                dot += a[i,k] * b[k,j]
            end
            total += dot
        end
    end
    return total
end

matmul_sum(a[1:2,1:2], b[1:2,1:2], 2)  # JIT warmup

t = @elapsed begin
    result = matmul_sum(a, b, N)
end

println("matrix-multiply: $result")
println("__time_ms: $(t * 1000)")
