"""Fibonacci Sequence - Julia equivalent of fibonacci.stn"""

function fibonacci(n::Int)
    a, b = 0.0, 1.0
    for _ in 1:n
        a, b = b, a + b
    end
    return a
end

N = 500000

fibonacci(1)  # warmup JIT
elapsed = @elapsed result = fibonacci(N)
println("fibonacci: $result")
println("__time_ms: $(elapsed * 1000)")
