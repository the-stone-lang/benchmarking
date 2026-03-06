% Matrix Multiply - MATLAB equivalent of matrix-multiply.stn

N = 50;

n = N;

% Build matrices
a = zeros(n, n);
b = zeros(n, n);
for i = 0:n-1
    for j = 0:n-1
        a(i+1, j+1) = mod(i * n + j, 97) + 1;
        b(i+1, j+1) = mod(j * n + i, 53) + 1;
    end
end

tic;
total = 0;
for i = 1:n
    for j = 1:n
        dot = 0;
        for k = 1:n
            dot = dot + a(i, k) * b(k, j);
        end
        total = total + dot;
    end
end
elapsed = toc * 1000;

fprintf('matrix-multiply: %d\n', total);
fprintf('__time_ms: %.6f\n', elapsed);
