% Sum of Squares - MATLAB equivalent of sum-of-squares.stn

N = 10000000;

n = N;

tic;
s = 0;
for i = 1:n
    s = s + i * i;
end
elapsed = toc * 1000;

fprintf('sum_sq: %.17g\n', s);
fprintf('__time_ms: %.6f\n', elapsed);
