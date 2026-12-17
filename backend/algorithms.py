def iterative(n):
    result = 1
    for factor in range(2, n + 1):
        result *= factor
    return result


def recursive(n):
    if n <= 1:
        return 1
    return n * recursive(n - 1)
