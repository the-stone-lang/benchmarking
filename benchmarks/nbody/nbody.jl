"""N-Body Simulation - Julia equivalent of nbody.stn"""

function nbody(steps::Int)
    x1, y1 = 1.0, 0.0
    x2, y2 = 0.0, 2.0
    x3, y3 = -1.5, 0.0
    x4, y4 = 0.0, -2.5
    vx1, vy1 = 0.0, 0.5
    vx2, vy2 = -0.4, 0.0
    vx3, vy3 = 0.0, -0.3
    vx4, vy4 = 0.35, 0.0

    dt = 0.01
    for _ in 1:steps
        r1 = sqrt(x1*x1 + y1*y1) + 0.01
        r2 = sqrt(x2*x2 + y2*y2) + 0.01
        r3 = sqrt(x3*x3 + y3*y3) + 0.01
        r4 = sqrt(x4*x4 + y4*y4) + 0.01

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

        vx1 = nvx1; vy1 = nvy1; vx2 = nvx2; vy2 = nvy2
        vx3 = nvx3; vy3 = nvy3; vx4 = nvx4; vy4 = nvy4
        x1 = nx1; y1 = ny1; x2 = nx2; y2 = ny2
        x3 = nx3; y3 = ny3; x4 = nx4; y4 = ny4
    end

    ke = 0.5 * (vx1*vx1 + vy1*vy1 + vx2*vx2 + vy2*vy2 +
                vx3*vx3 + vy3*vy3 + vx4*vx4 + vy4*vy4)
    return ke
end

N = 10000

nbody(1)  # warmup JIT
elapsed = @elapsed result = nbody(N)
println("nbody: $result")
println("__time_ms: $(elapsed * 1000)")
