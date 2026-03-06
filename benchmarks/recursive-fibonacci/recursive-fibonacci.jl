"""Recursive Fibonacci - Julia equivalent of recursive-fibonacci.stn"""

function fib(n::Int)::Int
    if n <= 1
        return n
    end
    return fib(n - 1) + fib(n - 2)
end

N = 35

fib(5)  # warmup JIT
elapsed = @elapsed result = fib(N)
println("recursive-fibonacci: $result")
println("__time_ms: $(elapsed * 1000)")
