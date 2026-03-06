function collatz_steps(n::Int)
    steps = 0
    val = n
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

# JIT warmup
collatz_steps(27)

function sweep(n)
    total = 0
    for i in 1:n
        total += collatz_steps(i)
    end
    return total
end

N = 10000

sweep(1)  # JIT warmup

local result
t = @elapsed begin
    result = sweep(N)
end

println("collatz-sweep: $result")
println("__time_ms: $(t * 1000)")
