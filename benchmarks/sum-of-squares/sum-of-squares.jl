"""Sum of Squares - Julia equivalent of sum-of-squares.stn"""

function sum_of_squares(n::Int)
    s = 0
    for i in 1:n
        s += i * i
    end
    return s
end

N = 10000000

sum_of_squares(1)  # warmup JIT
elapsed = @elapsed result = sum_of_squares(N)
println("sum_sq: $result")
println("__time_ms: $(elapsed * 1000)")
