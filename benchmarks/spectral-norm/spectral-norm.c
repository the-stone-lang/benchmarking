/* Spectral Norm - C equivalent of spectral-norm.stn */
#include <stdio.h>
#include <math.h>
#include <time.h>

double spectral_norm(int n, int iterations) {
    double norm = 0;
    for (int iter = 0; iter < iterations; iter++) {
        double s = 0.0;
        for (int i = 0; i < n; i++) {
            double rs = 0.0;
            for (int j = 0; j < n; j++) {
                int denom = ((i + j) * (i + j + 1)) / 2 + i + 1;
                rs += 1.0 / denom;
            }
            s += rs * rs;
        }
        norm = sqrt(s);
    }
    return norm;
}

int main(void) {
    int N = 100;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);
    double result = spectral_norm(N, 10);
    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("spectral_norm: %.17g\n", result);
    printf("__time_ms: %.6f\n", elapsed);
    return 0;
}
