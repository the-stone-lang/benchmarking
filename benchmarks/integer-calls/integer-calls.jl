"""Integer Calls Benchmark - Julia equivalent of integer-calls.stn"""

function collatz_steps(n::Int)
    val, steps = n, 0
    while val > 1
        if val % 2 == 0
            val = div(val, 2)
        else
            val = 3 * val + 1
        end
        steps += 1
    end
    return steps
end

function gcd_bench(a::Int, b::Int)
    x, y = a, b
    while y > 0
        x, y = y, x % y
    end
    return x
end

function is_prime(n::Int)
    if n < 2
        return 0
    end
    i = 2
    while i * i <= n
        if n % i == 0
            return 0
        end
        i += 1
    end
    return 1
end

function bench_integer_calls(n::Int)
    total = 0
    for i in 1:n
        c = collatz_steps(i)
        g = gcd_bench(i, n - i + 1)
        p = is_prime(i)
        total += c + g + p
    end
    return total
end

N = 100000

bench_integer_calls(1)  # warmup JIT
elapsed = @elapsed result = bench_integer_calls(N)
println("integer-calls: $result")
println("__time_ms: $(elapsed * 1000)")
