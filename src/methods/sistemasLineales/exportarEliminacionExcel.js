import * as XLSX from "xlsx";
import { parseMatrixFromText, parseVectorFromText } from "../common.js";

const referencia = (fila, columna) => XLSX.utils.encode_cell({ r: fila, c: columna });

function ponerValor(hoja, fila, columna, valor) {
  hoja[referencia(fila, columna)] = { t: typeof valor === "number" ? "n" : "s", v: valor };
}

function ponerFormula(hoja, fila, columna, formula, valor) {
  hoja[referencia(fila, columna)] = { t: "n", f: formula.replace(/^=/, ""), v: valor };
}

function filasMatriz(filas, n) {
  return filas.filter((fila) => Array.isArray(fila.solucion) && fila.solucion.length === n && Array.isArray(fila.solucion[0]));
}

export function exportarEliminacionExcel(resultado, nombreMetodo, matrizA, vectorB, tipo) {
  const A = parseMatrixFromText(matrizA, "matriz A");
  const b = parseVectorFromText(vectorB, "vector b");
  const n = A.length;
  const hoja = {};
  const encabezadoSistema = 3;
  const filaSistema = encabezadoSistema + 1;
  const colVectorB = n + 1;
  const etapas = filasMatriz(resultado.filas, n);
  let filaEtapa = filaSistema + n + 3;

  ponerValor(hoja, 0, 0, nombreMetodo);
  ponerValor(hoja, 1, 0, "Las celdas calculadas contienen fórmulas de Excel; selecciónalas para verlas.");
  ponerValor(hoja, encabezadoSistema - 1, 0, "Sistema original [A|b]");
  ponerValor(hoja, encabezadoSistema, 0, "Fila");
  for (let j = 0; j < n; j++) ponerValor(hoja, encabezadoSistema, j + 1, `a${j + 1}`);
  ponerValor(hoja, encabezadoSistema, colVectorB, "b");

  for (let i = 0; i < n; i++) {
    ponerValor(hoja, filaSistema + i, 0, i + 1);
    for (let j = 0; j < n; j++) ponerValor(hoja, filaSistema + i, j + 1, A[i][j]);
    ponerValor(hoja, filaSistema + i, colVectorB, b[i]);
  }

  let filaAnterior = filaSistema;
  for (let k = 0; k < etapas.length; k++) {
    const etapa = etapas[k];
    const pivoteIndex = etapa.pivoteIndex ?? k;
    const filaEncabezado = filaEtapa;
    const filaDatos = filaEncabezado + 1;
    const filaOrigen = (i) => filaAnterior + (i === k ? pivoteIndex : i === pivoteIndex ? k : i);
    const tieneFactor = new Set((etapa.factores ?? []).map(({ fila }) => fila));

    ponerValor(hoja, filaEncabezado - 1, 0, etapa.paso);
    ponerValor(hoja, filaEncabezado, 0, "Fila");
    for (let j = 0; j < n; j++) ponerValor(hoja, filaEncabezado, j + 1, `a${j + 1}`);
    ponerValor(hoja, filaEncabezado, n + 1, "b");

    for (let i = 0; i < n; i++) {
      ponerValor(hoja, filaDatos + i, 0, i + 1);
      for (let j = 0; j <= n; j++) {
        const columna = j + 1;
        let formula;

        if (tipo === "gauss") {
          if (i <= k || j < k) {
            formula = referencia(filaOrigen(i), columna);
          } else {
            const actual = referencia(filaOrigen(i), columna);
            const entrada = referencia(filaOrigen(i), k + 1);
            const pivote = referencia(filaOrigen(k), k + 1);
            const filaPivote = referencia(filaOrigen(k), columna);
            formula = `${actual}-(${entrada}/${pivote})*${filaPivote}`;
          }
        } else if (i === k) {
          formula = j < k
            ? referencia(filaOrigen(i), columna)
            : `${referencia(filaOrigen(i), columna)}/${referencia(filaOrigen(k), k + 1)}`;
        } else if (j < k || !tieneFactor.has(i)) {
          formula = referencia(filaOrigen(i), columna);
        } else {
          const actual = referencia(filaOrigen(i), columna);
          const factor = referencia(filaOrigen(i), k + 1);
          const pivoteOriginal = referencia(filaOrigen(k), k + 1);
          const pivoteColumna = referencia(filaOrigen(k), columna);
          formula = `${actual}-(${factor}/${pivoteOriginal})*${pivoteColumna}`;
        }

        ponerFormula(hoja, filaDatos + i, columna, formula, etapa.solucion[i][j]);
      }
    }

    filaAnterior = filaDatos;
    filaEtapa = filaDatos + n + 2;
  }

  const filaSolucion = filaEtapa;
  const filaDatosSolucion = filaSolucion + 1;
  const colResultado = 1;
  ponerValor(hoja, filaSolucion - 1, 0, "Solución y error residual");
  ponerValor(hoja, filaSolucion, 0, "Variable");
  ponerValor(hoja, filaSolucion, colResultado, "x");

  const fuente = (i, j) => referencia(filaAnterior + i, j + 1);
  for (let i = 0; i < n; i++) {
    ponerValor(hoja, filaDatosSolucion + i, 0, `x${i + 1}`);
    let formula;
    if (tipo === "gaussJordan") {
      formula = fuente(i, n);
    } else {
      const suma = Array.from({ length: n - i - 1 }, (_, indice) => {
        const j = i + indice + 1;
        return `${fuente(i, j)}*${referencia(filaDatosSolucion + j, colResultado)}`;
      });
      formula = `(${fuente(i, n)}-${suma.length ? suma.join("+") : "0"})/${fuente(i, i)}`;
    }
    ponerFormula(hoja, filaDatosSolucion + i, colResultado, formula, resultado.raiz[i]);
  }

  const filaError = filaDatosSolucion + n;
  const residuos = A.map((fila, i) => {
    const suma = fila.map((_, j) =>
      `${referencia(filaSistema + i, j + 1)}*${referencia(filaDatosSolucion + j, colResultado)}`
    );
    return `${referencia(filaSistema + i, colVectorB)}-(${suma.join("+")})`;
  });
  ponerValor(hoja, filaError, 0, "Error residual máximo");
  ponerFormula(hoja, filaError, colResultado, `MAX(${residuos.map((residuo) => `ABS(${residuo})`).join(",")})`, resultado.errorFinal);

  hoja["!ref"] = XLSX.utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: filaError, c: Math.max(n + 1, colResultado) },
  });
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, tipo === "gauss" ? "Gauss" : "Gauss-Jordan");
  XLSX.writeFile(libro, tipo === "gauss" ? "Resultado_Gauss_Eliminacion.xlsx" : "Resultado_Gauss_Jordan.xlsx");
}
