/**
 * Formats Excel utilisés dans tous les rapports.
 */
export const ExcelFormats = {

  /**
   * Nombre entier.
   * Exemple :
   * 1 250
   */
  integer: "#,##0",

  /**
   * Nombre décimal.
   * Exemple :
   * 125,50
   */
  decimal: "#,##0.00",

  /**
   * Surface.
   * Exemple :
   * 245,50 m²
   */
  surface: '#,##0.00 "m²"',

  /**
   * Prix unitaire.
   * Exemple :
   * 85 000 FCFA/m²
   */
  unitPrice: '#,##0 "FCFA/m²"',

  /**
   * Valeur financière.
   * Exemple :
   * 24 500 000 FCFA
   */
  currency: '#,##0 "FCFA"',

  /**
   * Pourcentage / coefficient.
   * Exemple :
   * 0,85
   */
  coefficient: "0.00",

  /**
   * Date française.
   */
  date: "dd/mm/yyyy",

} as const;