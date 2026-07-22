import ExcelJS from "exceljs";

/**
 * Cache des images déjà ajoutées
 * au workbook.
 *
 * clé = URL
 * valeur = imageId
 */
export const imageCache = new Map<string, number>();

/**
 * Télécharge une image depuis une URL publique.
 */
async function downloadImage(url: string): Promise<ArrayBuffer> {

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Impossible de télécharger l'image: ${url}`
    );
  }
  const imageBuffer = await response.arrayBuffer();
  return imageBuffer;

}

/**
 * Déduit l'extension du fichier.
 */
function getImageExtension(url: string): "png" | "jpeg" {

  const lower = url.toLowerCase();

  if (
    lower.includes(".png")
  ) {
    return "png";
  }

  return "jpeg";

}

/**
 * Ajoute une image dans le Workbook
 * et retourne son imageId.
 */
async function addWorkbookImage( workbook: ExcelJS.Workbook,imageUrl: string): Promise<number> {

  // Vérifie si l'image est déjà dans le workbook
  const cachedImage = imageCache.get(imageUrl);

  if (cachedImage !== undefined) {
    return cachedImage;
  }

  let buffer: ArrayBuffer;

    try {

        buffer = await downloadImage(imageUrl);

    } catch (error) {

        console.error(error);

        throw error;

    }

  const imageId = workbook.addImage({

      buffer,

      extension: getImageExtension(imageUrl),

    });

    // Mise en cache
    imageCache.set(imageUrl,imageId);

  return imageId;

}

/**
 * Insère une photo dans une cellule Excel.
 */
export async function insertConstructionPhoto(
  workbook: ExcelJS.Workbook,
  worksheet: ExcelJS.Worksheet,
  imageUrl: string,
  row: number,
  column: number
): Promise<void> {

  // Aucune photo
  if (!imageUrl?.trim()) {
    return;
  }

  // Création de l'image dans le workbook
  const imageId = await addWorkbookImage(
    workbook,
    imageUrl
  );

  // Agrandit la ligne pour laisser la place à la photo
  const excelRow = worksheet.getRow(row);

  if (!excelRow.height || excelRow.height < 60) {
    excelRow.height = 60;
   }

  // Insertion de l'image
  worksheet.addImage(imageId, {
    tl: {
    col: column - 1 + 0.2,
    row: row - 1 + 0.15,
  },

  ext: {
    width: 80,
    height: 55,
  },

  editAs: "oneCell",
  });

}