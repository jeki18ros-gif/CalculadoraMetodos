import { parseMatrixFromText, parseVectorFromText } from "../common.js";

export function calcularJacobi({ matrizA, vectorB, x0, tolerancia = 1e-6, maxIteraciones = 100 }) {
  const A = parseMatrixFromText(matrizA, "matriz A");
  const b = parseVectorFromText(vectorB, "vector b");
  const inicial = parseVectorFromText(x0 || "0;0;0", "vector inicial");

  if (A.length !== A[0].length) {
    throw new Error("La matriz A debe ser cuadrada.");
  }

  if (A.length !== b.length || A.length !== inicial.length) {
    throw new Error("La matriz A, el vector b y el vector inicial deben tener la misma dimensión.");
  }

  if (A.some((fila, i) => Math.abs(fila[i]) <= Number.EPSILON)) {
    throw new Error("La diagonal de la matriz A no puede contener ceros para aplicar Jacobi.");
  }

  const filas = [];
  let x = [...inicial];
  let convergio = false;
  let error = Infinity;

  for (let k = 0; k < maxIteraciones; k++) {
    const nuevo = new Array(x.length).fill(0);

    for (let i = 0; i < x.length; i++) {
      let suma = 0;
      for (let j = 0; j < x.length; j++) {
        if (i !== j) {
          suma += A[i][j] * x[j];
        }
      }
      nuevo[i] = (b[i] - suma) / A[i][i];
    }

    const diferencia = Math.sqrt(nuevo.reduce((suma, valor, i) => suma + (valor - x[i]) ** 2, 0));
    const norma = Math.sqrt(nuevo.reduce((suma, valor) => suma + valor ** 2, 0));
    error = norma === 0 ? (diferencia === 0 ? 0 : Infinity) : (diferencia / norma) * 100;
    convergio = error <= tolerancia;
    filas.push({
      k,
      x: [...nuevo],
      error,
      convergencia: convergio ? "converge" : "diverge",
      ...Object.fromEntries(nuevo.map((valor, i) => [`x${i + 1}`, valor])),
    });

    x = nuevo;
    if (convergio) break;
  }

  return {
    raiz: x,
    iteraciones: filas.length,
    errorFinal: error,
    convergio,
    filas,
  };
}
