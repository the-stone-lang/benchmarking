% Integer Calls Benchmark - MATLAB equivalent of integer-calls.stn

N = 100000;

n = N;

tic;
total = 0;
for i = 1:n
    c = collatz_steps(i);
    g = gcd_val(i, n - i + 1);
    p = is_prime_val(i);
    total = total + c + g + p;
end
elapsed = toc * 1000;

fprintf('integer-calls: %d\n', total);
fprintf('__time_ms: %.6f\n', elapsed);

function steps = collatz_steps(n)
    val = n;
    steps = 0;
    while val > 1
        if mod(val, 2) == 0
            val = floor(val / 2);
        else
            val = 3 * val + 1;
        end
        steps = steps + 1;
    end
end

function r = gcd_val(a, b)
    x = a; y = b;
    while y > 0
        tmp = y;
        y = mod(x, y);
        x = tmp;
    end
    r = x;
end

function r = is_prime_val(n)
    if n < 2
        r = 0;
        return;
    end
    i = 2;
    while i * i <= n
        if mod(n, i) == 0
            r = 0;
            return;
        end
        i = i + 1;
    end
    r = 1;
end
