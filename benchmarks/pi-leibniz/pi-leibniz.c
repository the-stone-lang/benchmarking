/* Pi via Leibniz Series - C equivalent of pi-leibniz.stn */
#include <stdio.h>
#include <time.h>

double pi_leibniz(int n) {
    double sum = 0.0;
    for (int i = 0; i < n; i++) {
        double term = 1.0 / (2.0 * i + 1.0);
        double sign = (i % 2 == 0) ? 1.0 : -1.0;
        sum += sign * term;
    }
    return sum * 4.0;
}

int main(void) {
    int N = 5000000;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);
    double result = pi_leibniz(N);
    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("pi-leibniz: %.17g\n", result);
    printf("__time_ms: %.6f\n", elapsed);
    return 0;
}
