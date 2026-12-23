import { crearResultadoFactorizacion, validarSistema } from "./common.js";

export function calcularCrout(entrada) {
  const { A, b, n, tolerancia } = validarSistema(entrada);
  const L = Array.from({ length: n }, () => new Array(n).fill(0));
  const U = Array.from({ length: n }, () => new Array(n).fill(0));

  for (let j = 0; j < n; j++) {
    U[j][j] = 1;

    for (let i = j; i < n; i++) {
      let suma = 0;
      for (let k = 0; k < j; k++) suma += L[i][k] * U[k][j];
      L[i][j] = A[i][j] - suma;
    }

    if (Math.abs(L[j][j]) <= tolerancia) {
      throw new Error("La matriz es singular o necesita pivoteo para aplicar Crout.");
    }

    for (let i = j + 1; i < n; i++) {
      let suma = 0;
      for (let k = 0; k < j; k++) suma += L[j][k] * U[k][i];
      U[j][i] = (A[j][i] - suma) / L[j][j];
    }
  }

  return crearResultadoFactorizacion(A, b, L, U, tolerancia, "Crout");
}
