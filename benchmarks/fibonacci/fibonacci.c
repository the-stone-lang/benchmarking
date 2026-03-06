/* Fibonacci Sequence - C equivalent of fibonacci.stn */
#include <stdio.h>
#include <time.h>

double fibonacci(int n) {
    double a = 0.0, b = 1.0;
    for (int i = 0; i < n; i++) {
        double next = a + b;
        a = b;
        b = next;
    }
    return a;
}

int main(void) {
    int N = 500000;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);
    double result = fibonacci(N);
    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("fibonacci: %.17g\n", result);
    printf("__time_ms: %.6f\n", elapsed);
    return 0;
}
