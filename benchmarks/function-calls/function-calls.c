/* Function Call Overhead - C equivalent of function-calls.stn */
#include <stdio.h>
#include <time.h>

double add(double a, double b) { return a + b; }
double mul(double a, double b) { return a * b; }
double compute(double x) { return add(mul(x, x), mul(add(x, 1), add(x, 2))); }

double call_overhead(int n) {
    double s = 0;
    for (int i = 0; i < n; i++) {
        s += compute((double)i);
    }
    return s;
}

int main(void) {
    int N = 500000;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);
    double result = call_overhead(N);
    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("calls: %.17g\n", result);
    printf("__time_ms: %.6f\n", elapsed);
    return 0;
}
