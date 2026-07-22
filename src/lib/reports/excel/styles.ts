import type ExcelJS from "exceljs";

/**
 * Couleurs officielles du rapport
 */
const COLORS = {
  PRIMARY: "0B5D3B",
  PRIMARY_LIGHT: "E2EFDA",
  HEADER_BG: "D9EAD3",
  TOTAL_BG: "FFF2CC",
  WHITE: "FFFFFF",
  BLACK: "000000",
  BORDER: "808080",
};

export const REPORT_THEME = {
  primary: "0B5D3B",
  secondary: "E2EFDA",
  total: "FFF2CC",
  white: "FFFFFF",
  black: "000000",
};

/**
 * Style du grand titre
 */
export const titleStyle: Partial<ExcelJS.Style> = {
  font: {
    bold: true,
    size: 16,
    color: {
      argb: COLORS.PRIMARY,
    },
  },

  alignment: {
    horizontal: "center",
    vertical: "middle",
  },
};

/**
 * Style des sous-titres
 */
export const subtitleStyle: Partial<ExcelJS.Style> = {
  font: {
    bold: true,
    size: 12,
  },

  alignment: {
    horizontal: "left",
    vertical: "middle",
  },
};

/**
 * Style des en-têtes du tableau
 */
export const headerStyle: Partial<ExcelJS.Style> = {
  font: {
    bold: true,
    color: {
      argb: COLORS.WHITE,
    },
  },

  fill: {
    type: "pattern",
    pattern: "solid",
    fgColor: {
      argb: COLORS.PRIMARY,
    },
  },

  border: {
    top: {
      style: "thin",
    },
    left: {
      style: "thin",
    },
    bottom: {
      style: "thin",
    },
    right: {
      style: "thin",
    },
  },

  alignment: {
    horizontal: "center",
    vertical: "middle",
    wrapText: true,
  },
};

/**
 * Style des cellules normales
 */
export const bodyStyle: Partial<ExcelJS.Style> = {
  border: {
    top: {
      style: "thin",
    },
    left: {
      style: "thin",
    },
    bottom: {
      style: "thin",
    },
    right: {
      style: "thin",
    },
  },

  alignment: {
    vertical: "middle",
    wrapText: true,
  },

  font: {
    size: 10,
  },
};

/**
 * Style des lignes TOTAL
 */
export const totalStyle: Partial<ExcelJS.Style> = {
  font: {
    bold: true,
    size: 10,
  },

  fill: {
    type: "pattern",
    pattern: "solid",
    fgColor: {
      argb: COLORS.TOTAL_BG,
    },
  },

  border: {
    top: {
      style: "medium",
    },
    left: {
      style: "thin",
    },
    bottom: {
      style: "medium",
    },
    right: {
      style: "thin",
    },
  },
};

/**
 * Style des montants financiers
 */
export const currencyStyle: Partial<ExcelJS.Style> = {
  numFmt: '#,##0 "FCFA"',

  alignment: {
    horizontal: "right",
  },
};

/**
 * Style des surfaces
 */
export const surfaceStyle: Partial<ExcelJS.Style> = {
  numFmt: '0.00 "m²"',

  alignment: {
    horizontal: "center",
  },
};

/**
 * Style des pourcentages
 */
export const percentageStyle: Partial<ExcelJS.Style> = {
  numFmt: "0%",

  alignment: {
    horizontal: "center",
  },
};

export const summaryTitleStyle: Partial<ExcelJS.Style> = {
  font: {
    bold: true,
    size: 13,
    color: {
      argb: "FFFFFF",
    },
  },

  fill: {
    type: "pattern",
    pattern: "solid",
    fgColor: {
      argb: "0B5D3B",
    },
  },

  alignment: {
    horizontal: "center",
    vertical: "middle",
  },

  border: bodyStyle.border,
};

export const summaryValueStyle: Partial<ExcelJS.Style> = {
  font: {
    bold: true,
    size: 11,
  },

  alignment: {
    horizontal: "right",
    vertical: "middle",
  },

  border: bodyStyle.border,
};