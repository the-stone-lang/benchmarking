/* N-Body Simulation - C equivalent of nbody.stn */
#include <stdio.h>
#include <math.h>
#include <time.h>

double nbody(int steps) {
    double x1 = 1.0, y1 = 0.0, x2 = 0.0, y2 = 2.0;
    double x3 = -1.5, y3 = 0.0, x4 = 0.0, y4 = -2.5;
    double vx1 = 0.0, vy1 = 0.5, vx2 = -0.4, vy2 = 0.0;
    double vx3 = 0.0, vy3 = -0.3, vx4 = 0.35, vy4 = 0.0;
    double dt = 0.01;

    for (int s = 0; s < steps; s++) {
        double r1 = sqrt(x1*x1 + y1*y1) + 0.01;
        double r2 = sqrt(x2*x2 + y2*y2) + 0.01;
        double r3 = sqrt(x3*x3 + y3*y3) + 0.01;
        double r4 = sqrt(x4*x4 + y4*y4) + 0.01;

        double ax1 = -x1 / (r1*r1*r1), ay1 = -y1 / (r1*r1*r1);
        double ax2 = -x2 / (r2*r2*r2), ay2 = -y2 / (r2*r2*r2);
        double ax3 = -x3 / (r3*r3*r3), ay3 = -y3 / (r3*r3*r3);
        double ax4 = -x4 / (r4*r4*r4), ay4 = -y4 / (r4*r4*r4);

        /* Simultaneous update (matches Stone evolve semantics) */
        double nvx1 = vx1 + ax1*dt, nvy1 = vy1 + ay1*dt;
        double nvx2 = vx2 + ax2*dt, nvy2 = vy2 + ay2*dt;
        double nvx3 = vx3 + ax3*dt, nvy3 = vy3 + ay3*dt;
        double nvx4 = vx4 + ax4*dt, nvy4 = vy4 + ay4*dt;

        double nx1 = x1 + vx1*dt, ny1 = y1 + vy1*dt;
        double nx2 = x2 + vx2*dt, ny2 = y2 + vy2*dt;
        double nx3 = x3 + vx3*dt, ny3 = y3 + vy3*dt;
        double nx4 = x4 + vx4*dt, ny4 = y4 + vy4*dt;

        vx1 = nvx1; vy1 = nvy1; vx2 = nvx2; vy2 = nvy2;
        vx3 = nvx3; vy3 = nvy3; vx4 = nvx4; vy4 = nvy4;
        x1 = nx1; y1 = ny1; x2 = nx2; y2 = ny2;
        x3 = nx3; y3 = ny3; x4 = nx4; y4 = ny4;
    }

    return 0.5 * (vx1*vx1 + vy1*vy1 + vx2*vx2 + vy2*vy2 +
                  vx3*vx3 + vy3*vy3 + vx4*vx4 + vy4*vy4);
}

int main(void) {
    int N = 10000;
    struct timespec _ts_start, _ts_end;
    timespec_get(&_ts_start, TIME_UTC);
    double result = nbody(N);
    timespec_get(&_ts_end, TIME_UTC);
    double elapsed = (_ts_end.tv_sec - _ts_start.tv_sec) * 1000.0 + (_ts_end.tv_nsec - _ts_start.tv_nsec) / 1e6;
    printf("nbody: %.17g\n", result);
    printf("__time_ms: %.6f\n", elapsed);
    return 0;
}
