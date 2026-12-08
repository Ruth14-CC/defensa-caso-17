"""
Verificación Simbólica del Caso 17 (Cálculo II - UNIFRANZ)
"""
import sympy as sp

x, y, lam, M = sp.symbols('x y lambda M', positive=True, real=True)

B = 30 * sp.sqrt(x) + 40 * sp.sqrt(y)
g = x + y - 120

BMg_x = sp.diff(B, x)
BMg_y = sp.diff(B, y)

L = B - lam * g
sol = sp.solve([sp.diff(L, x), sp.diff(L, y), sp.diff(L, lam)], (x, y, lam), dict=True)[0]

x_opt, y_opt = sol[x], sol[y]
lam_opt = sp.simplify(sol[lam])
B_opt = sp.simplify(B.subs({x: x_opt, y: y_opt}))

H_eval = sp.hessian(B, (x, y)).subs({x: x_opt, y: y_opt})
det_H = sp.simplify(H_eval.det())

H_bar = sp.Matrix([
    [0, sp.diff(g, x), sp.diff(g, y)],
    [sp.diff(g, x), H_eval[0, 0], H_eval[0, 1]],
    [sp.diff(g, y), H_eval[1, 0], H_eval[1, 1]],
])
det_H_bar = sp.simplify(H_bar.det())

B_M = sp.simplify(B.subs({x: sp.Rational(9, 25) * M, y: sp.Rational(16, 25) * M}))
dB_dM = sp.diff(B_M, M)

if __name__ == "__main__":
    print("=== VERIFICACIÓN SIMBÓLICA · CASO 17 ===")
    print(f"BMg_x = {BMg_x}  |  BMg_y = {BMg_y}")
    print(f"x* = {x_opt} ({float(x_opt):.2f})  |  y* = {y_opt} ({float(y_opt):.2f})")
    print(f"λ* = {lam_opt} ≈ {float(lam_opt):.4f}  |  B* = {B_opt} ≈ {float(B_opt):.2f}")
    print(f"det(H) = {float(det_H):.7f} > 0  |  |H_bar| = {float(det_H_bar):.5f} > 0")
    print(f"B*(M) = {B_M}  |  dB*/dM(120) = {float(dB_dM.subs(M, 120)):.4f}")
