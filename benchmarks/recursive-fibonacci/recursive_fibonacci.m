% Recursive Fibonacci - MATLAB equivalent of recursive-fibonacci.stn

N = 35;

tic;
result = fib(N);
elapsed = toc * 1000;

fprintf('recursive-fibonacci: %d\n', result);
fprintf('__time_ms: %.6f\n', elapsed);

function r = fib(n)
    if n <= 1
        r = n;
    else
        r = fib(n - 1) + fib(n - 2);
    end
end
