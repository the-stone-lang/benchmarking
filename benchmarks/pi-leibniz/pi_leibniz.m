% Pi via Leibniz Series - MATLAB equivalent of pi-leibniz.stn

N = 5000000;

n = N;

tic;
sum_val = 0.0;
for i = 0:n-1
    term = 1.0 / (2 * i + 1);
    if mod(i, 2) == 0
        sum_val = sum_val + term;
    else
        sum_val = sum_val - term;
    end
end
result = sum_val * 4.0;
elapsed = toc * 1000;

fprintf('pi-leibniz: %.17g\n', result);
fprintf('__time_ms: %.6f\n', elapsed);
