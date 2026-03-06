% Fibonacci Sequence - MATLAB equivalent of fibonacci.stn

N = 500000;

n = N;

tic;
a = 0.0;
b = 1.0;
for i = 1:n
    next = a + b;
    a = b;
    b = next;
end
elapsed = toc * 1000;

fprintf('fibonacci: %.17g\n', a);
fprintf('__time_ms: %.6f\n', elapsed);
