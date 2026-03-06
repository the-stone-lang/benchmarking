"""Function Call Overhead - Julia equivalent of function-calls.stn"""

add(a, b) = a + b
mul(a, b) = a * b
compute(x) = add(mul(x, x), mul(add(x, 1), add(x, 2)))

function call_overhead(n::Int)
    s = 0
    for i in 0:n-1
        s += compute(i)
    end
    return s
end

N = 500000

call_overhead(1)  # warmup JIT
elapsed = @elapsed result = call_overhead(N)
println("calls: $result")
println("__time_ms: $(elapsed * 1000)")
