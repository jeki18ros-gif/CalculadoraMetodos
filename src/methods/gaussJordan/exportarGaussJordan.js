import { exportarEliminacionExcel } from "../sistemasLineales/exportarEliminacionExcel.js";

export function exportarGaussJordan(resultado, nombreFuncion, matrizA, vectorB) {
  exportarEliminacionExcel(resultado, `Gauss-Jordan (${nombreFuncion})`, matrizA, vectorB, "gaussJordan");
}
