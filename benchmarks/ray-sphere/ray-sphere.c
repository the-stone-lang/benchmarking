/* Ray-Sphere Intersection - C equivalent of ray-sphere.stn */
#include <stdio.h>
#include <math.h>
#include <time.h>

int ray_sphere(int width, int height, int n_spheres) {
    int total = 0;
    for (int py = 0; py < height; py++) {
        int row_hits = 0;
        for (int px = 0; px < width; px++) {
            /* Ray from (0,0,-5) toward pixel on screen */
            double dx = ((double)px / width) * 2.0 - 1.0;
            double dy = ((double)py / height) * 2.0 - 1.0;
            double dz = 1.0;
            double dlen = sqrt(dx * dx + dy * dy + dz * dz);
            double ndx = dx / dlen;
            double ndy = dy / dlen;
            double ndz = dz / dlen;

            /* Test against spheres along z-axis */
            int found = 0;
            for (int s = 0; s < n_spheres && found == 0; s++) {
                /* Sphere at (0, 0, s*3), radius 0.5 */
                double ox = 0.0;
                double oy = 0.0;
                double oz = -5.0 - s * 3.0;
                double b = 2.0 * (ndx * ox + ndy * oy + ndz * oz);
                double c = ox * ox + oy * oy + oz * oz - 0.25;
                double disc = b * b - 4.0 * c;
                if (disc >= 0) found = 1;
            }
            row_hits += found;
        }
        total += row_hits;
    }
    return total;
}

int main(void) {
    int N = 200;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);
    int result = ray_sphere(N, N, 5);
    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("ray-sphere: %d\n", result);
    printf("__time_ms: %.6f\n", elapsed);
    return 0;
}
