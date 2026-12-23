import * as XLSX from "xlsx";
import { parseMatrixFromText, parseVectorFromText } from "../common.js";

const referencia = (fila, columna) => XLSX.utils.encode_cell({ r: fila, c: columna });

function ponerValor(hoja, fila, columna, valor) {
  const direccion = referencia(fila, columna);
  hoja[direccion] = { t: typeof valor === "number" ? "n" : "s", v: valor };
}

function ponerFormula(hoja, fila, columna, formula, valor) {
  const direccion = referencia(fila, columna);
  const tipo = typeof valor === "number" && Number.isFinite(valor) ? "n" : "s";
  hoja[direccion] = { t: tipo, f: formula.replace(/^=/, ""), v: Number.isFinite(valor) ? valor : "infinito" };
}

function sumaCuadrados(referencias) {
  return `SQRT(SUM(${referencias.map((celda) => `(${celda})^2`).join(",")}))`;
}

export function exportarJacobi(resultado, nombreFuncion, matrizA, vectorB, x0, tolerancia = 1e-6) {
  const A = parseMatrixFromText(matrizA, "matriz A");
  const b = parseVectorFromText(vectorB, "vector b");
  const inicial = parseVectorFromText(x0, "vector inicial");
  const n = A.length;
  const filaA = 3;
  const filaEncabezadosA = filaA - 1;
  const columnaB = n + 2;
  const columnaX0 = n + 3;
  const columnaTolerancia = n + 4;
  const filaTabla = n + 5;
  const filaInicial = filaTabla + 1;
  const columnaError = n + 1;
  const columnaConvergencia = n + 2;
  const hoja = {};

  ponerValor(hoja, 0, 0, "Método de Jacobi");
  ponerValor(hoja, 1, 0, `Nombre: ${nombreFuncion}`);
  ponerValor(hoja, 2, 0, "Las celdas calculadas contienen fórmulas de Excel; selecciónalas para verlas.");
  ponerValor(hoja, filaEncabezadosA, 0, "Sistema");
  ponerValor(hoja, filaEncabezadosA, columnaB, "b");
  ponerValor(hoja, filaEncabezadosA, columnaX0, "x inicial");
  ponerValor(hoja, filaEncabezadosA, columnaTolerancia, "Tolerancia");

  for (let j = 0; j < n; j++) {
    ponerValor(hoja, filaEncabezadosA, j + 1, `x${j + 1}`);
  }
  for (let i = 0; i < n; i++) {
    ponerValor(hoja, filaA + i, 0, `Ecuación ${i + 1}`);
    ponerValor(hoja, filaA + i, columnaB, b[i]);
    ponerValor(hoja, filaA + i, columnaX0, inicial[i]);
    if (i === 0) ponerValor(hoja, filaA + i, columnaTolerancia, Number(tolerancia));
    for (let j = 0; j < n; j++) {
      ponerValor(hoja, filaA + i, j + 1, A[i][j]);
    }
  }

  ponerValor(hoja, filaTabla, 0, "k");
  for (let j = 0; j < n; j++) {
    ponerValor(hoja, filaTabla, j + 1, `x${j + 1}`);
  }
  ponerValor(hoja, filaTabla, columnaError, "Error relativo (%)");
  ponerValor(hoja, filaTabla, columnaConvergencia, "Convergencia");

  ponerValor(hoja, filaInicial, 0, 0);
  for (let j = 0; j < n; j++) {
    ponerValor(hoja, filaInicial, j + 1, inicial[j]);
  }

  resultado.filas.forEach((iteracion, indice) => {
    const fila = filaInicial + indice + 1;
    const filaAnterior = fila - 1;

    ponerValor(hoja, fila, 0, iteracion.k + 1);
    for (let i = 0; i < n; i++) {
      const terminos = [];
      for (let j = 0; j < n; j++) {
        if (j !== i) {
          terminos.push(`${referencia(filaA + i, j + 1)}*${referencia(filaAnterior, j + 1)}`);
        }
      }
      const suma = terminos.length ? terminos.join("+") : "0";
      const formula = `(${referencia(filaA + i, columnaB)}-(${suma}))/${referencia(filaA + i, i + 1)}`;
      ponerFormula(hoja, fila, i + 1, formula, iteracion.x[i]);
    }

    const valoresActuales = Array.from({ length: n }, (_, j) => referencia(fila, j + 1));
    const diferencias = Array.from({ length: n }, (_, j) =>
      `${referencia(fila, j + 1)}-${referencia(filaAnterior, j + 1)}`
    );
    const normaActual = sumaCuadrados(valoresActuales);
    const normaDiferencia = sumaCuadrados(diferencias);
    const formulaError = `IF(${normaActual}=0,IF(${normaDiferencia}=0,0,"infinito"),${normaDiferencia}/${normaActual}*100)`;
    ponerFormula(hoja, fila, columnaError, formulaError, iteracion.error);

    const celdaError = referencia(fila, columnaError);
    const celdaTol = referencia(filaA, columnaTolerancia);
    const formulaConvergencia = `IF(ISNUMBER(${celdaError}),IF(${celdaError}<=${celdaTol},"converge","diverge"),"diverge")`;
    ponerFormula(hoja, fila, columnaConvergencia, formulaConvergencia, iteracion.convergencia);
  });

  hoja["!ref"] = XLSX.utils.encode_range({
    s: { r: 0, c: 0 },
    e: {
      r: filaInicial + resultado.filas.length,
      c: Math.max(columnaTolerancia, columnaConvergencia),
    },
  });
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, "Jacobi");
  XLSX.writeFile(libro, "Resultado_Jacobi.xlsx");
}
