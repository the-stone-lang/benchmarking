/* Binary Trees - C equivalent of binary-trees.stn */
#include <stdio.h>
#include <time.h>

double make_tree(int depth) {
    /* Count nodes in a complete binary tree: 2^(depth+1) - 1 */
    double s = 1;
    for (int d = 0; d < depth; d++) {
        s = s * 2 + 1;
    }
    return s;
}

double bench_trees(int max_depth) {
    double total = 0.0;
    for (int d = 4; d <= max_depth; d += 2) {
        /* Number of iterations at this depth: 2^(max_depth - d) */
        int iterations = 1;
        for (int k = 0; k < max_depth - d; k++) {
            iterations *= 2;
        }
        /* Sum tree sizes */
        double subtotal = 0.0;
        for (int i = 0; i < iterations; i++) {
            subtotal += make_tree(d);
        }
        total += subtotal;
    }
    return total;
}

int main(void) {
    int N = 18;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);
    double result = bench_trees(N);
    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("binary-trees: %.17g\n", result);
    printf("__time_ms: %.6f\n", elapsed);
    return 0;
}
