/* Integer Calls Benchmark - C equivalent of integer-calls.stn */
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

int gcd(int a, int b) {
    int x = a, y = b;
    while (y > 0) {
        int tmp = y;
        y = x % y;
        x = tmp;
    }
    return x;
}

int is_prime(int n) {
    if (n < 2) return 0;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) return 0;
    }
    return 1;
}

long long bench_integer_calls(int n) {
    long long total = 0;
    for (int i = 1; i <= n; i++) {
        int c = collatz_steps(i);
        int g = gcd(i, n - i + 1);
        int p = is_prime(i);
        total += c + g + p;
    }
    return total;
}

int main(void) {
    int N = 100000;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);
    long long result = bench_integer_calls(N);
    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("integer-calls: %lld\n", result);
    printf("__time_ms: %.6f\n", elapsed);
    return 0;
}
