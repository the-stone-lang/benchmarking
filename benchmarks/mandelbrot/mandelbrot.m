% Mandelbrot Set - MATLAB equivalent of mandelbrot.stn

N = 200;

width = N;
height = N;
max_iter = 100;

tic;
pixels = 0;
for py = 0:height-1
    for px = 0:width-1
        x0 = (px / width) * 3.5 - 2.5;
        y0 = (py / height) * 2.0 - 1.0;

        x = 0.0;
        y = 0.0;
        i = 0;
        while x*x + y*y <= 4.0 && i < max_iter
            xtemp = x*x - y*y + x0;
            y = 2*x*y + y0;
            x = xtemp;
            i = i + 1;
        end

        if i == max_iter
            pixels = pixels + 1;
        end
    end
end
elapsed = toc * 1000;

fprintf('mandelbrot: %d\n', pixels);
fprintf('__time_ms: %.6f\n', elapsed);
