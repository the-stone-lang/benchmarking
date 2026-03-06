"""Mandelbrot Set - Python equivalent of mandelbrot.stn"""
import time

def mandelbrot(width, height, max_iter):
    pixels = 0
    for py in range(height):
        for px in range(width):
            x0 = (px / width) * 3.5 - 2.5
            y0 = (py / height) * 2.0 - 1.0

            x, y, i = 0.0, 0.0, 0
            while x*x + y*y <= 4 and i < max_iter:
                xtemp = x*x - y*y + x0
                y = 2*x*y + y0
                x = xtemp
                i += 1

            if i == max_iter:
                pixels += 1
    return pixels

if __name__ == "__main__":
    N = 200
    start = time.perf_counter()
    result = mandelbrot(N, N, 100)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"mandelbrot: {result}")
    print(f"__time_ms: {elapsed:.6f}")
