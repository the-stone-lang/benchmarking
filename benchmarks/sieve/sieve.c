/* Sieve of Eratosthenes - C equivalent of sieve.stn */
#include <stdio.h>
#include <time.h>

int sieve_count(int limit) {
    int count = 0;
    for (int n = 2; n <= limit; n++) {
        int prime = 1;
        for (int d = 2; d * d <= n; d++) {
            if (n % d == 0) {
                prime = 0;
                break;
            }
        }
        if (prime) count++;
    }
    return count;
}

int main(void) {
    int N = 50000;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);
    int result = sieve_count(N);
    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("sieve: %d\n", result);
    printf("__time_ms: %.6f\n", elapsed);
    return 0;
}
