"""Binary Trees - Julia equivalent of binary-trees.stn"""

function make_tree(depth::Int)::Int
    # Count nodes in a complete binary tree of given depth
    # Total nodes = 2^(depth+1) - 1
    s = 1
    for _ in 1:depth
        s = s * 2 + 1
    end
    return s
end

function bench_trees(max_depth::Int)::Int
    total = 0
    d = 4
    while d <= max_depth
        # Number of iterations at this depth
        iterations = 1
        for _ in 1:(max_depth - d)
            iterations *= 2
        end
        # Sum tree sizes
        subtotal = 0
        for _ in 1:iterations
            subtotal += make_tree(d)
        end
        total += subtotal
        d += 2
    end
    return total
end

N = 18

bench_trees(4)  # warmup JIT
elapsed = @elapsed result = bench_trees(N)
println("binary-trees: $result")
println("__time_ms: $(elapsed * 1000)")
