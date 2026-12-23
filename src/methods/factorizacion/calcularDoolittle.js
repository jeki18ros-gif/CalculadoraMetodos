import { crearResultadoFactorizacion, validarSistema } from "./common.js";

export function calcularDoolittle(entrada) {
  const { A, b, n, tolerancia } = validarSistema(entrada);
  const L = Array.from({ length: n }, () => new Array(n).fill(0));
  const U = Array.from({ length: n }, () => new Array(n).fill(0));

  for (let k = 0; k < n; k++) {
    L[k][k] = 1;

    for (let j = k; j < n; j++) {
      let suma = 0;
      for (let p = 0; p < k; p++) suma += L[k][p] * U[p][j];
      U[k][j] = A[k][j] - suma;
    }

    if (Math.abs(U[k][k]) <= tolerancia) {
      throw new Error("La matriz es singular o necesita pivoteo para aplicar Doolittle.");
    }

    for (let i = k + 1; i < n; i++) {
      let suma = 0;
      for (let p = 0; p < k; p++) suma += L[i][p] * U[p][k];
      L[i][k] = (A[i][k] - suma) / U[k][k];
    }
  }

  return crearResultadoFactorizacion(A, b, L, U, tolerancia, "Doolittle");
}
