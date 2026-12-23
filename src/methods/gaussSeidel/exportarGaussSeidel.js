import * as XLSX from "xlsx";
import { parseMatrixFromText, parseVectorFromText } from "../common.js";

const referencia = (fila, columna) => XLSX.utils.encode_cell({ r: fila, c: columna });

function ponerValor(hoja, fila, columna, valor) {
  hoja[referencia(fila, columna)] = { t: typeof valor === "number" ? "n" : "s", v: valor };
}

function ponerFormula(hoja, fila, columna, formula, valor) {
  hoja[referencia(fila, columna)] = {
    t: typeof valor === "number" && Number.isFinite(valor) ? "n" : "s",
    f: formula.replace(/^=/, ""),
    v: Number.isFinite(valor) ? valor : String(valor),
  };
}

export function exportarGaussSeidel(resultado, nombreFuncion, matrizA, vectorB, x0, tolerancia = 1e-6) {
  const A = parseMatrixFromText(matrizA, "matriz A");
  const b = parseVectorFromText(vectorB, "vector b");
  const inicial = parseVectorFromText(x0, "vector inicial");
  const n = A.length;
  const hoja = {};
  const filaSistema = 3;
  const filaEncabezadoSistema = filaSistema - 1;
  const columnaB = n + 2;
  const columnaX0 = n + 3;
  const columnaTol = n + 4;
  const filaTabla = n + 5;
  const filaInicial = filaTabla + 1;
  const columnaError = n + 1;
  const columnaConvergencia = n + 2;

  ponerValor(hoja, 0, 0, "Método de Gauss-Seidel");
  ponerValor(hoja, 1, 0, `Nombre: ${nombreFuncion}`);
  ponerValor(hoja, 2, 0, "Las celdas calculadas contienen fórmulas de Excel; selecciónalas para verlas.");
  ponerValor(hoja, filaEncabezadoSistema, 0, "Sistema");
  ponerValor(hoja, filaEncabezadoSistema, columnaB, "b");
  ponerValor(hoja, filaEncabezadoSistema, columnaX0, "x inicial");
  ponerValor(hoja, filaEncabezadoSistema, columnaTol, "Tolerancia");
  for (let j = 0; j < n; j++) ponerValor(hoja, filaEncabezadoSistema, j + 1, `x${j + 1}`);

  for (let i = 0; i < n; i++) {
    ponerValor(hoja, filaSistema + i, 0, `Ecuación ${i + 1}`);
    ponerValor(hoja, filaSistema + i, columnaB, b[i]);
    ponerValor(hoja, filaSistema + i, columnaX0, inicial[i]);
    if (i === 0) ponerValor(hoja, filaSistema + i, columnaTol, Number(tolerancia));
    for (let j = 0; j < n; j++) ponerValor(hoja, filaSistema + i, j + 1, A[i][j]);
  }

  ponerValor(hoja, filaTabla, 0, "k");
  for (let j = 0; j < n; j++) ponerValor(hoja, filaTabla, j + 1, `x${j + 1}`);
  ponerValor(hoja, filaTabla, columnaError, "Error máximo");
  ponerValor(hoja, filaTabla, columnaConvergencia, "Convergencia");
  ponerValor(hoja, filaInicial, 0, 0);
  for (let j = 0; j < n; j++) ponerValor(hoja, filaInicial, j + 1, inicial[j]);

  resultado.filas.forEach((iteracion, indice) => {
    const fila = filaInicial + indice + 1;
    const filaAnterior = fila - 1;
    ponerValor(hoja, fila, 0, iteracion.k + 1);

    for (let i = 0; i < n; i++) {
      const terminos = [];
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const filaValor = j < i ? fila : filaAnterior;
        terminos.push(`${referencia(filaSistema + i, j + 1)}*${referencia(filaValor, j + 1)}`);
      }
      const formula = `(${referencia(filaSistema + i, columnaB)}-(${terminos.length ? terminos.join("+") : "0"}))/${referencia(filaSistema + i, i + 1)}`;
      ponerFormula(hoja, fila, i + 1, formula, iteracion.x[i]);
    }

    const diferencias = Array.from({ length: n }, (_, j) =>
      `ABS(${referencia(fila, j + 1)}-${referencia(filaAnterior, j + 1)})`
    );
    const celdaError = referencia(fila, columnaError);
    ponerFormula(hoja, fila, columnaError, `MAX(${diferencias.join(",")})`, iteracion.error);
    ponerFormula(
      hoja,
      fila,
      columnaConvergencia,
      `IF(${celdaError}<=${referencia(filaSistema, columnaTol)},"converge","diverge")`,
      iteracion.convergencia
    );
  });

  hoja["!ref"] = XLSX.utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: filaInicial + resultado.filas.length, c: Math.max(columnaTol, columnaConvergencia) },
  });
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, "Gauss-Seidel");
  XLSX.writeFile(libro, "Resultado_Gauss_Seidel.xlsx");
}
