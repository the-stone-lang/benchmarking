"""Mandelbrot Set - Julia equivalent of mandelbrot.stn"""

function mandelbrot(width::Int, height::Int, max_iter::Int)
    pixels = 0
    for py in 0:height-1
        for px in 0:width-1
            x0 = (px / width) * 3.5 - 2.5
            y0 = (py / height) * 2.0 - 1.0

            x, y, i = 0.0, 0.0, 0
            while x*x + y*y <= 4 && i < max_iter
                xtemp = x*x - y*y + x0
                y = 2*x*y + y0
                x = xtemp
                i += 1
            end

            if i == max_iter
                pixels += 1
            end
        end
    end
    return pixels
end

N = 200

mandelbrot(2, 2, 2)  # warmup JIT
elapsed = @elapsed result = mandelbrot(N, N, 100)
println("mandelbrot: $result")
println("__time_ms: $(elapsed * 1000)")
