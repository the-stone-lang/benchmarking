"""Large Sort - Julia equivalent of large-sort.stn"""

function large_sort(n::Int)
    data = [(i * 1103515245 + 12345) % 2147483648 for i in 0:n-1]
    sorted = sort(data)
    checksum = 0.0
    for i in 1:100
        checksum += sorted[i]
    end
    return checksum
end

N = 50000

large_sort(100)  # warmup JIT
elapsed = @elapsed result = large_sort(N)
println("large-sort: $result")
println("__time_ms: $(elapsed * 1000)")
