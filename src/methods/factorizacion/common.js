import { parseMatrixFromText, parseVectorFromText } from "../common.js";

export function validarSistema({ matrizA, vectorB, tolerancia = 1e-10 }) {
  const A = parseMatrixFromText(matrizA, "matriz A");
  const b = parseVectorFromText(vectorB, "vector b");

  if (A.length !== A[0].length) {
    throw new Error("La matriz A debe ser cuadrada.");
  }

  if (A.length !== b.length) {
    throw new Error("La matriz A y el vector b deben tener la misma dimensión.");
  }

  const umbral = Number(tolerancia);
  if (!Number.isFinite(umbral) || umbral <= 0) {
    throw new Error("La tolerancia debe ser un número positivo.");
  }

  return { A, b, n: A.length, tolerancia: umbral };
}

export function resolverTriangular(matriz, vector, superior, tolerancia, metodo) {
  const n = vector.length;
  const solucion = new Array(n).fill(0);

  for (let paso = 0; paso < n; paso++) {
    const i = superior ? n - 1 - paso : paso;
    const diagonal = matriz[i][i];
    if (Math.abs(diagonal) <= tolerancia) {
      throw new Error(`La matriz de ${metodo} tiene un pivote nulo o demasiado pequeño.`);
    }

    let suma = 0;
    const inicio = superior ? i + 1 : 0;
    const fin = superior ? n : i;
    for (let j = inicio; j < fin; j++) {
      suma += matriz[i][j] * solucion[j];
    }
    solucion[i] = (vector[i] - suma) / diagonal;
  }

  return solucion;
}

export function crearResultadoFactorizacion(A, b, L, U, tolerancia, metodo) {
  const n = A.length;
  const Y = resolverTriangular(L, b, false, tolerancia, metodo);
  const X = resolverTriangular(U, Y, true, tolerancia, metodo);
  const residuos = A.map((fila, i) =>
    Math.abs(b[i] - fila.reduce((suma, valor, j) => suma + valor * X[j], 0))
  );

  return {
    raiz: X,
    iteraciones: n,
    errorFinal: Math.max(...residuos),
    convergio: true,
    factorL: L,
    factorU: U,
    vectorY: Y,
    filas: [
      { paso: "Sustitución progresiva (L·Y = b)", resultado: Y },
      { paso: "Sustitución regresiva (U·X = Y)", resultado: X },
    ],
  };
}
