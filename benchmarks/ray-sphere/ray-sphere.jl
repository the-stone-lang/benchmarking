"""Ray-Sphere Intersection - Julia equivalent of ray-sphere.stn"""

function ray_sphere(width::Int, height::Int, n_spheres::Int)::Int
    total = 0
    for py in 0:height-1
        for px in 0:width-1
            # Ray from (0,0,-5) toward pixel on screen
            dx = (px / width) * 2.0 - 1.0
            dy = (py / height) * 2.0 - 1.0
            dz = 1.0
            dlen = sqrt(dx * dx + dy * dy + dz * dz)
            ndx = dx / dlen
            ndy = dy / dlen
            ndz = dz / dlen

            # Test against spheres along z-axis
            found = 0
            for s in 0:n_spheres-1
                if found != 0
                    break
                end
                # Sphere at (0, 0, s*3), radius 0.5
                # Ray origin relative to sphere center
                ox = 0.0
                oy = 0.0
                oz = -5.0 - s * 3.0
                b = 2.0 * (ndx * ox + ndy * oy + ndz * oz)
                c = ox * ox + oy * oy + oz * oz - 0.25
                disc = b * b - 4.0 * c
                if disc >= 0
                    found = 1
                end
            end
            total += found
        end
    end
    return total
end

N = 200

ray_sphere(10, 10, 2)  # warmup JIT
elapsed = @elapsed result = ray_sphere(N, N, 5)
println("ray-sphere: $result")
println("__time_ms: $(elapsed * 1000)")
