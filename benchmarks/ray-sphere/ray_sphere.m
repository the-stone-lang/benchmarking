% Ray-Sphere Intersection - MATLAB equivalent of ray-sphere.stn

N = 200;

tic;
result = compute_ray_sphere(N, N, 5);
elapsed = toc * 1000;

fprintf('ray-sphere: %d\n', result);
fprintf('__time_ms: %.6f\n', elapsed);

function total = compute_ray_sphere(width, height, n_spheres)
    total = 0;
    for py = 0:height-1
        row_hits = 0;
        for px = 0:width-1
            % Ray from (0,0,-5) toward pixel on screen
            dx = (px / width) * 2.0 - 1.0;
            dy = (py / height) * 2.0 - 1.0;
            dz = 1.0;
            dlen = sqrt(dx*dx + dy*dy + dz*dz);
            ndx = dx / dlen;
            ndy = dy / dlen;
            ndz = dz / dlen;

            % Test against spheres along z-axis
            found = 0;
            for s = 0:n_spheres-1
                if found == 1
                    break;
                end
                % Sphere at (0, 0, s*3), radius 0.5
                ox = 0.0;
                oy = 0.0;
                oz = -5.0 - s * 3.0;
                b = 2.0 * (ndx * ox + ndy * oy + ndz * oz);
                c = ox*ox + oy*oy + oz*oz - 0.25;
                disc = b*b - 4.0*c;
                if disc >= 0
                    found = 1;
                end
            end
            row_hits = row_hits + found;
        end
        total = total + row_hits;
    end
end
