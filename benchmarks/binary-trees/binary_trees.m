% Binary Trees - MATLAB equivalent of binary-trees.stn

N = 18;

tic;
result = bench_trees(N);
elapsed = toc * 1000;

fprintf('binary-trees: %.17g\n', result);
fprintf('__time_ms: %.6f\n', elapsed);

function s = make_tree(depth)
    % Count nodes in a complete binary tree: 2^(depth+1) - 1
    s = 1;
    for d = 1:depth
        s = s * 2 + 1;
    end
end

function total = bench_trees(max_depth)
    total = 0;
    for d = 4:2:max_depth
        % Number of iterations at this depth: 2^(max_depth - d)
        iterations = 1;
        for k = 1:(max_depth - d)
            iterations = iterations * 2;
        end
        % Sum tree sizes
        subtotal = 0;
        for i = 1:iterations
            subtotal = subtotal + make_tree(d);
        end
        total = total + subtotal;
    end
end
