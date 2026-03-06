/* Large Sort - C equivalent of large-sort.stn */
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int cmp_double(const void *a, const void *b) {
    double da = *(const double *)a;
    double db = *(const double *)b;
    if (da < db) return -1;
    if (da > db) return 1;
    return 0;
}

int main(void) {
    int N = 50000;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);

    double *data = (double *)malloc(N * sizeof(double));

    for (int i = 0; i < N; i++) {
        data[i] = ((long long)i * 1103515245 + 12345) % 2147483648LL;
    }

    qsort(data, N, sizeof(double), cmp_double);

    double checksum = 0.0;
    for (int i = 0; i < 100; i++) {
        checksum += data[i];
    }

    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("large-sort: %.17g\n", checksum);
    printf("__time_ms: %.6f\n", elapsed);
    free(data);
    return 0;
}
