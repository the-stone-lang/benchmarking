"""Sieve of Eratosthenes - Julia equivalent of sieve.stn"""

function sieve_count(limit::Int)
    count = 0
    for n in 2:limit
        prime = true
        d = 2
        while d * d <= n
            if n % d == 0
                prime = false
                break
            end
            d += 1
        end
        if prime
            count += 1
        end
    end
    return count
end

N = 50000

sieve_count(10)  # warmup JIT
elapsed = @elapsed result = sieve_count(N)
println("sieve: $result")
println("__time_ms: $(elapsed * 1000)")
