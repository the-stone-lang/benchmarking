/* Collatz Sweep - C equivalent of collatz-sweep.stn */
#include <stdio.h>
#include <time.h>

int collatz_steps(int n) {
    int val = n, steps = 0;
    while (val > 1) {
        if (val % 2 == 0)
            val = val / 2;
        else
            val = 3 * val + 1;
        steps++;
    }
    return steps;
}

int main(void) {
    int N = 10000;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);

    long long total = 0;
    for (int i = 1; i <= N; i++) {
        total += collatz_steps(i);
    }

    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("collatz-sweep: %lld\n", total);
    printf("__time_ms: %.6f\n", elapsed);
    return 0;
}
