"""Ray-Sphere Intersection - Python equivalent of ray-sphere.stn"""
import math
import time

def ray_sphere(width, height, n_spheres):
    total = 0
    for py in range(height):
        row_hits = 0
        for px in range(width):
            # Ray from (0,0,-5) toward pixel on screen
            dx = (px / width) * 2.0 - 1.0
            dy = (py / height) * 2.0 - 1.0
            dz = 1.0
            dlen = math.sqrt(dx * dx + dy * dy + dz * dz)
            ndx = dx / dlen
            ndy = dy / dlen
            ndz = dz / dlen

            # Test against spheres along z-axis
            found = 0
            for s in range(n_spheres):
                if found != 0:
                    break
                # Sphere at (0, 0, s*3), radius 0.5
                # Ray origin relative to sphere center
                ox = 0.0
                oy = 0.0
                oz = -5.0 - s * 3.0
                b = 2.0 * (ndx * ox + ndy * oy + ndz * oz)
                c = ox * ox + oy * oy + oz * oz - 0.25
                disc = b * b - 4.0 * c
                if disc >= 0:
                    found = 1
            row_hits += found
        total += row_hits
    return total

if __name__ == "__main__":
    N = 200
    start = time.perf_counter()
    result = ray_sphere(N, N, 5)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"ray-sphere: {result}")
    print(f"__time_ms: {elapsed:.6f}")
