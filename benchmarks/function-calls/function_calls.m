% Function Call Overhead - MATLAB equivalent of function-calls.stn

N = 500000;

n = N;

tic;
s = 0;
for i = 0:n-1
    s = s + compute_val(i);
end
elapsed = toc * 1000;

fprintf('calls: %.17g\n', s);
fprintf('__time_ms: %.6f\n', elapsed);

function r = add_val(a, b)
    r = a + b;
end

function r = mul_val(a, b)
    r = a * b;
end

function r = compute_val(x)
    r = add_val(mul_val(x, x), mul_val(add_val(x, 1), add_val(x, 2)));
end
