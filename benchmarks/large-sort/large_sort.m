% Large Sort - MATLAB equivalent of large-sort.stn

N = 50000;

data = mod(int64(0:N-1) * int64(1103515245) + int64(12345), int64(2147483648));
data = double(data);

tic;
sorted_data = sort(data);
checksum = sum(sorted_data(1:100));
elapsed = toc * 1000;

fprintf('large-sort: %.17g\n', checksum);
fprintf('__time_ms: %.6f\n', elapsed);
