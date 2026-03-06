/* Harmonic Series - C equivalent of harmonic.stn */
#include <stdio.h>
#include <time.h>

double harmonic(int n) {
    double s = 0.0;
    for (int i = 1; i <= n; i++) {
        s += 1.0 / i;
    }
    return s;
}

int main(void) {
    int N = 1000000;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);
    double result = harmonic(N);
    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("harmonic: %.17g\n", result);
    printf("__time_ms: %.6f\n", elapsed);
    return 0;
}
