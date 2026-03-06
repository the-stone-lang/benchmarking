% Sieve of Eratosthenes - MATLAB equivalent of sieve.stn

N = 50000;

limit = N;

tic;
count = 0;
for n = 2:limit
    is_prime = true;
    d = 2;
    while d * d <= n
        if mod(n, d) == 0
            is_prime = false;
            break;
        end
        d = d + 1;
    end
    if is_prime
        count = count + 1;
    end
end
elapsed = toc * 1000;

fprintf('sieve: %d\n', count);
fprintf('__time_ms: %.6f\n', elapsed);
