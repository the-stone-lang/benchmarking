% Spectral Norm - MATLAB equivalent of spectral-norm.stn

N = 100;

n = N;
iterations = 10;

tic;
norm_val = 0;
for iter = 1:iterations
    s = 0.0;
    for i = 0:n-1
        rs = 0.0;
        for j = 0:n-1
            denom = floor((i + j) * (i + j + 1) / 2) + i + 1;
            rs = rs + 1.0 / denom;
        end
        s = s + rs * rs;
    end
    norm_val = sqrt(s);
end
elapsed = toc * 1000;

fprintf('spectral_norm: %.17g\n', norm_val);
fprintf('__time_ms: %.6f\n', elapsed);
