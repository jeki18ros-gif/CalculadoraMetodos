import { crearResultadoFactorizacion, validarSistema } from "./common.js";

export function calcularCholesky(entrada) {
  const { A, b, n, tolerancia } = validarSistema(entrada);
  const L = Array.from({ length: n }, () => new Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (Math.abs(A[i][j] - A[j][i]) > tolerancia) {
        throw new Error("La matriz debe ser simétrica definida positiva para aplicar Cholesky.");
      }
    }
  }

  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let suma = 0;
      for (let k = 0; k < j; k++) suma += L[i][k] * L[j][k];

      if (i === j) {
        const diagonal = A[i][i] - suma;
        if (diagonal <= tolerancia) {
          throw new Error("La matriz debe ser simétrica definida positiva para aplicar Cholesky.");
        }
        L[i][j] = Math.sqrt(diagonal);
      } else {
        L[i][j] = (A[i][j] - suma) / L[j][j];
      }
    }
  }

  const U = L.map((fila, i) => fila.map((_, j) => L[j][i]));
  return crearResultadoFactorizacion(A, b, L, U, tolerancia, "Cholesky");
}
