% Collatz Sweep - MATLAB equivalent of collatz-sweep.stn

N = 10000;

tic;
total = 0;
for i = 1:N
    total = total + collatz_steps(i);
end
elapsed = toc * 1000;

fprintf('collatz-sweep: %d\n', total);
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
