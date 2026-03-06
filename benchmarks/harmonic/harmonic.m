% Harmonic Series - MATLAB equivalent of harmonic.stn

N = 1000000;

n = N;

tic;
s = 0.0;
for i = 1:n
    s = s + 1.0 / i;
end
elapsed = toc * 1000;

fprintf('harmonic: %.17g\n', s);
fprintf('__time_ms: %.6f\n', elapsed);
