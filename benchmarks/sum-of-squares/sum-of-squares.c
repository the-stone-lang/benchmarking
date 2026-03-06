/* Sum of Squares - C equivalent of sum-of-squares.stn */
#include <stdio.h>
#include <time.h>

double sum_of_squares(int n) {
    double s = 0;
    for (int i = 1; i <= n; i++) {
        s += (double)i * (double)i;
    }
    return s;
}

int main(void) {
    int N = 10000000;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);
    double result = sum_of_squares(N);
    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("sum_sq: %.17g\n", result);
    printf("__time_ms: %.6f\n", elapsed);
    return 0;
}
