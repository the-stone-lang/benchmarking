"""N-Body Simulation - Python equivalent of nbody.stn"""
import math
import time

def nbody(steps):
    x1, y1 = 1.0, 0.0
    x2, y2 = 0.0, 2.0
    x3, y3 = -1.5, 0.0
    x4, y4 = 0.0, -2.5
    vx1, vy1 = 0.0, 0.5
    vx2, vy2 = -0.4, 0.0
    vx3, vy3 = 0.0, -0.3
    vx4, vy4 = 0.35, 0.0

    dt = 0.01
    for _ in range(steps):
        r1 = math.sqrt(x1*x1 + y1*y1) + 0.01
        r2 = math.sqrt(x2*x2 + y2*y2) + 0.01
        r3 = math.sqrt(x3*x3 + y3*y3) + 0.01
        r4 = math.sqrt(x4*x4 + y4*y4) + 0.01

        ax1 = -x1 / (r1*r1*r1); ay1 = -y1 / (r1*r1*r1)
        ax2 = -x2 / (r2*r2*r2); ay2 = -y2 / (r2*r2*r2)
        ax3 = -x3 / (r3*r3*r3); ay3 = -y3 / (r3*r3*r3)
        ax4 = -x4 / (r4*r4*r4); ay4 = -y4 / (r4*r4*r4)

        # Simultaneous update (matches Stone evolve semantics)
        nvx1 = vx1 + ax1*dt; nvy1 = vy1 + ay1*dt
        nvx2 = vx2 + ax2*dt; nvy2 = vy2 + ay2*dt
        nvx3 = vx3 + ax3*dt; nvy3 = vy3 + ay3*dt
        nvx4 = vx4 + ax4*dt; nvy4 = vy4 + ay4*dt

        nx1 = x1 + vx1*dt; ny1 = y1 + vy1*dt
        nx2 = x2 + vx2*dt; ny2 = y2 + vy2*dt
        nx3 = x3 + vx3*dt; ny3 = y3 + vy3*dt
        nx4 = x4 + vx4*dt; ny4 = y4 + vy4*dt

        vx1, vy1, vx2, vy2 = nvx1, nvy1, nvx2, nvy2
        vx3, vy3, vx4, vy4 = nvx3, nvy3, nvx4, nvy4
        x1, y1, x2, y2 = nx1, ny1, nx2, ny2
        x3, y3, x4, y4 = nx3, ny3, nx4, ny4

    ke = 0.5 * (vx1*vx1 + vy1*vy1 + vx2*vx2 + vy2*vy2 +
                vx3*vx3 + vy3*vy3 + vx4*vx4 + vy4*vy4)
    return ke

if __name__ == "__main__":
    N = 10000
    start = time.perf_counter()
    result = nbody(N)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"nbody: {result}")
    print(f"__time_ms: {elapsed:.6f}")
