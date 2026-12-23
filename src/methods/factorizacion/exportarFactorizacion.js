import * as XLSX from "xlsx";

export function exportarFactorizacion(resultado, nombreMetodo, matrizA, vectorB) {
  const filas = [
    [`Método de ${nombreMetodo}`],
    [`Matriz A: ${matrizA}`],
    [`Vector b: ${vectorB}`],
    [],
    ["Factor L"],
    ...resultado.factorL,
    [],
    ["Factor U"],
    ...resultado.factorU,
    [],
    ["Vector Y (L·Y = b)", ...resultado.vectorY],
    ["Solución X", ...resultado.raiz],
    [],
    ["Paso", "Resultado"],
    ...resultado.filas.map((fila) => [fila.paso, fila.resultado.join("; ")]),
  ];
  const hoja = XLSX.utils.aoa_to_sheet(filas);
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, nombreMetodo.slice(0, 31));
  XLSX.writeFile(libro, `Resultado_${nombreMetodo}.xlsx`);
}
