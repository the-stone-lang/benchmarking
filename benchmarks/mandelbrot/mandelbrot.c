/* Mandelbrot Set - C equivalent of mandelbrot.stn */
#include <stdio.h>
#include <time.h>

int mandelbrot(int width, int height, int max_iter) {
    int pixels = 0;
    for (int py = 0; py < height; py++) {
        for (int px = 0; px < width; px++) {
            double x0 = ((double)px / width) * 3.5 - 2.5;
            double y0 = ((double)py / height) * 2.0 - 1.0;

            double x = 0.0, y = 0.0;
            int i = 0;
            while (x*x + y*y <= 4.0 && i < max_iter) {
                double xtemp = x*x - y*y + x0;
                y = 2*x*y + y0;
                x = xtemp;
                i++;
            }

            if (i == max_iter) pixels++;
        }
    }
    return pixels;
}

int main(void) {
    int N = 200;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);
    int result = mandelbrot(N, N, 100);
    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("mandelbrot: %d\n", result);
    printf("__time_ms: %.6f\n", elapsed);
    return 0;
}
