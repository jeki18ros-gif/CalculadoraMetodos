import { exportarEliminacionExcel } from "../sistemasLineales/exportarEliminacionExcel.js";

export function exportarGaussEliminacion(resultado, nombreFuncion, matrizA, vectorB) {
  exportarEliminacionExcel(resultado, `Eliminación de Gauss (${nombreFuncion})`, matrizA, vectorB, "gauss");
}
