"""Harmonic Series - Julia equivalent of harmonic.stn"""

function harmonic(n::Int)
    s = 0.0
    for i in 1:n
        s += 1.0 / i
    end
    return s
end

N = 1000000

harmonic(1)  # warmup JIT
elapsed = @elapsed result = harmonic(N)
println("harmonic: $result")
println("__time_ms: $(elapsed * 1000)")
