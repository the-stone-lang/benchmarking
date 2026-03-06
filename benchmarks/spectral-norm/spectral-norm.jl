"""Spectral Norm - Julia equivalent of spectral-norm.stn"""

function spectral_norm(n::Int, iterations::Int)
    norm = 0.0
    for _ in 1:iterations
        s = 0.0
        for i in 0:n-1
            rs = 0.0
            for j in 0:n-1
                denom = div((i + j) * (i + j + 1), 2) + i + 1
                rs += 1.0 / denom
            end
            s += rs * rs
        end
        norm = sqrt(s)
    end
    return norm
end

N = 100

spectral_norm(2, 1)  # warmup JIT
elapsed = @elapsed result = spectral_norm(N, 10)
println("spectral_norm: $result")
println("__time_ms: $(elapsed * 1000)")
