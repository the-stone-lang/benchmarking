% Array Sum-Reduce - MATLAB equivalent of array-sum-reduce.stn

N = 100000;

arr = mod((0:N-1) * 7 + 13, 1000);

tic;
result = sum(arr .* arr);
elapsed = toc * 1000;

fprintf('array-sum-reduce: %.17g\n', result);
fprintf('__time_ms: %.6f\n', elapsed);
