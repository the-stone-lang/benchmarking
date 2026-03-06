/* Array Sum-Reduce - C equivalent of array-sum-reduce.stn */
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int main(void) {
    int N = 100000;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);

    double *arr = (double *)malloc(N * sizeof(double));

    for (int i = 0; i < N; i++) {
        arr[i] = (i * 7 + 13) % 1000;
    }

    double total = 0.0;
    for (int i = 0; i < N; i++) {
        total += arr[i] * arr[i];
    }

    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("array-sum-reduce: %.17g\n", total);
    printf("__time_ms: %.6f\n", elapsed);
    free(arr);
    return 0;
}
