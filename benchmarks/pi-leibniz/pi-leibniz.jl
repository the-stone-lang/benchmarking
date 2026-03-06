"""Pi via Leibniz Series - Julia equivalent of pi-leibniz.stn"""

function pi_leibniz(n::Int)
    sum = 0.0
    for i in 0:n-1
        term = 1.0 / (2 * i + 1)
        sign = (i % 2 == 0) ? 1.0 : -1.0
        sum += sign * term
    end
    return sum * 4
end

N = 5000000

pi_leibniz(100)  # warmup JIT
elapsed = @elapsed result = pi_leibniz(N)
println("pi-leibniz: $result")
println("__time_ms: $(elapsed * 1000)")
