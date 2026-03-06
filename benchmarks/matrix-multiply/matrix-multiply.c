/* Matrix Multiply - C equivalent of matrix-multiply.stn */
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

int *a, *b;
int mat_n;

long long matmul_sum(void) {
    long long total = 0;
    for (int i = 0; i < mat_n; i++) {
        for (int j = 0; j < mat_n; j++) {
            long long dot = 0;
            for (int k = 0; k < mat_n; k++) {
                dot += (long long)a[i * mat_n + k] * b[k * mat_n + j];
            }
            total += dot;
        }
    }
    return total;
}

int main(void) {
    int N = 50;
    mat_n = N;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);

    a = (int *)malloc(N * N * sizeof(int));
    b = (int *)malloc(N * N * sizeof(int));

    /* Build matrices */
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            a[i * N + j] = (i * N + j) % 97 + 1;
            b[i * N + j] = (j * N + i) % 53 + 1;
        }
    }

    long long result = matmul_sum();
    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("matrix-multiply: %lld\n", result);
    printf("__time_ms: %.6f\n", elapsed);
    free(a);
    free(b);
    return 0;
}
