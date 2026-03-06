"""Array Sum-Reduce - Julia equivalent of array-sum-reduce.stn"""

function array_sum_reduce(n::Int)
    arr = [(i * 7 + 13) % 1000 for i in 0:n-1]
    total = 0.0
    for i in 1:n
        total += arr[i] * arr[i]
    end
    return total
end

N = 100000

array_sum_reduce(10)  # warmup JIT
elapsed = @elapsed result = array_sum_reduce(N)
println("array-sum-reduce: $result")
println("__time_ms: $(elapsed * 1000)")
