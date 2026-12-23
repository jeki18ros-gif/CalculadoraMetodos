import * as XLSX from "xlsx";
import { parseMatrixFromText, parseVectorFromText } from "../common.js";

const referencia = (fila, columna) => XLSX.utils.encode_cell({ r: fila, c: columna });

function ponerValor(hoja, fila, columna, valor) {
  const direccion = referencia(fila, columna);
  hoja[direccion] = { t: typeof valor === "number" ? "n" : "s", v: valor };
}

function ponerFormula(hoja, fila, columna, formula, valor) {
  const direccion = referencia(fila, columna);
  hoja[direccion] = { t: "n", f: formula.replace(/^=/, ""), v: valor };
}

function formulaSumaProductos(terminos) {
  return terminos.length ? terminos.join("+") : "0";
}

export function exportarFactorizacion(resultado, nombreMetodo, matrizA, vectorB) {
  const A = parseMatrixFromText(matrizA, "matriz A");
  const b = parseVectorFromText(vectorB, "vector b");
  const n = A.length;
  const esCholesky = nombreMetodo.toLowerCase() === "cholesky";
  const esCrout = nombreMetodo.toLowerCase() === "crout";
  const hoja = {};
  const columnaA = 1;
  const columnaB = n + 2;
  const filaA = 3;
  const filaEncabezadosA = filaA - 1;
  const filaFactores = n + 6;
  const filaDatosFactores = filaFactores + 1;
  const columnaL = 1;
  const columnaU = n + 3;
  const filaVectores = filaDatosFactores + n + 1;
  const columnaY = 1;
  const columnaX = 3;

  ponerValor(hoja, 0, 0, `Método de ${nombreMetodo}`);
  ponerValor(hoja, 1, 0, "Las celdas calculadas contienen fórmulas de Excel; selecciónalas para verlas.");
  ponerValor(hoja, 2, 0, "Sistema original");
  ponerValor(hoja, filaEncabezadosA, 0, "Fila");
  ponerValor(hoja, filaEncabezadosA, columnaB, "Vector b");
  for (let j = 0; j < n; j++) {
    ponerValor(hoja, filaEncabezadosA, columnaA + j, `a${j + 1}`);
  }
  for (let i = 0; i < n; i++) {
    ponerValor(hoja, filaA + i, 0, i + 1);
    ponerValor(hoja, filaA + i, columnaB, b[i]);
    for (let j = 0; j < n; j++) {
      ponerValor(hoja, filaA + i, columnaA + j, A[i][j]);
    }
  }

  ponerValor(hoja, filaFactores - 1, columnaL, "Factor L");
  ponerValor(hoja, filaFactores - 1, columnaU, esCholesky ? "Factor Lᵀ" : "Factor U");
  for (let j = 0; j < n; j++) {
    ponerValor(hoja, filaFactores, columnaL + j, `L${j + 1}`);
    ponerValor(hoja, filaFactores, columnaU + j, `${esCholesky ? "LT" : "U"}${j + 1}`);
  }

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const celdaL = referencia(filaDatosFactores + i, columnaL + j);
      const celdaU = referencia(filaDatosFactores + i, columnaU + j);
      let formulaL;
      let formulaU;

      if (esCholesky) {
        if (i < j) {
          formulaL = "0";
        } else if (i === j) {
          const terminos = Array.from({ length: j }, (_, k) =>
            `${referencia(filaDatosFactores + i, columnaL + k)}*${referencia(filaDatosFactores + j, columnaL + k)}`
          );
          formulaL = `SQRT(${referencia(filaA + i, columnaA + i)}-${formulaSumaProductos(terminos)})`;
        } else {
          const terminos = Array.from({ length: j }, (_, k) =>
            `${referencia(filaDatosFactores + i, columnaL + k)}*${referencia(filaDatosFactores + j, columnaL + k)}`
          );
          formulaL = `(${referencia(filaA + i, columnaA + j)}-${formulaSumaProductos(terminos)})/${referencia(filaDatosFactores + j, columnaL + j)}`;
        }
        formulaU = `=${referencia(filaDatosFactores + j, columnaL + i)}`;
      } else if (esCrout) {
        if (i < j) {
          formulaL = "0";
        } else {
          const terminos = Array.from({ length: j }, (_, k) =>
            `${referencia(filaDatosFactores + i, columnaL + k)}*${referencia(filaDatosFactores + k, columnaU + j)}`
          );
          formulaL = `${referencia(filaA + i, columnaA + j)}-${formulaSumaProductos(terminos)}`;
        }

        if (i === j) {
          formulaU = "1";
        } else if (i > j) {
          formulaU = "0";
        } else {
          const terminos = Array.from({ length: i }, (_, k) =>
            `${referencia(filaDatosFactores + i, columnaL + k)}*${referencia(filaDatosFactores + k, columnaU + j)}`
          );
          formulaU = `(${referencia(filaA + i, columnaA + j)}-${formulaSumaProductos(terminos)})/${referencia(filaDatosFactores + i, columnaL + i)}`;
        }
      } else {
        if (i < j) {
          formulaL = "0";
        } else if (i === j) {
          formulaL = "1";
        } else {
          const terminos = Array.from({ length: j }, (_, k) =>
            `${referencia(filaDatosFactores + i, columnaL + k)}*${referencia(filaDatosFactores + k, columnaU + j)}`
          );
          formulaL = `(${referencia(filaA + i, columnaA + j)}-${formulaSumaProductos(terminos)})/${referencia(filaDatosFactores + j, columnaU + j)}`;
        }

        if (i > j) {
          formulaU = "0";
        } else {
          const terminos = Array.from({ length: i }, (_, k) =>
            `${referencia(filaDatosFactores + i, columnaL + k)}*${referencia(filaDatosFactores + k, columnaU + j)}`
          );
          formulaU = `${referencia(filaA + i, columnaA + j)}-${formulaSumaProductos(terminos)}`;
        }
      }

      ponerFormula(hoja, filaDatosFactores + i, columnaL + j, formulaL, resultado.factorL[i][j]);
      ponerFormula(hoja, filaDatosFactores + i, columnaU + j, formulaU, resultado.factorU[i][j]);
      ponerValor(hoja, filaDatosFactores + i, 0, i + 1);
    }
  }

  ponerValor(hoja, filaVectores, 0, "Sustituciones");
  ponerValor(hoja, filaVectores, columnaY, "Vector Y (L·Y = b)");
  ponerValor(hoja, filaVectores, columnaX, "Solución X");
  const filaDatosVectores = filaVectores + 1;

  for (let i = 0; i < n; i++) {
    const terminosY = Array.from({ length: i }, (_, j) =>
      `${referencia(filaDatosFactores + i, columnaL + j)}*${referencia(filaDatosVectores + j, columnaY)}`
    );
    const formulaY = `(${referencia(filaA + i, columnaB)}-${formulaSumaProductos(terminosY)})/${referencia(filaDatosFactores + i, columnaL + i)}`;
    ponerFormula(hoja, filaDatosVectores + i, columnaY, formulaY, resultado.vectorY[i]);

    const terminosX = Array.from({ length: n - i - 1 }, (_, indice) => {
      const j = i + indice + 1;
      return `${referencia(filaDatosFactores + i, columnaU + j)}*${referencia(filaDatosVectores + j, columnaX)}`;
    });
    const formulaX = `(${referencia(filaDatosVectores + i, columnaY)}-${formulaSumaProductos(terminosX)})/${referencia(filaDatosFactores + i, columnaU + i)}`;
    ponerFormula(hoja, filaDatosVectores + i, columnaX, formulaX, resultado.raiz[i]);
    ponerValor(hoja, filaDatosVectores + i, 0, i + 1);
  }

  hoja["!ref"] = XLSX.utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: filaDatosVectores + n - 1, c: columnaU + n - 1 },
  });
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, nombreMetodo.slice(0, 31));
  XLSX.writeFile(libro, `Resultado_${nombreMetodo}.xlsx`);
}
