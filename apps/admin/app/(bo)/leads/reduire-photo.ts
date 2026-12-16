/**
 * LEAD-4, LEAD-26 : une photo est réduite sur le téléphone avant l'envoi. 1600 px de grand côté
 * et du JPEG à 85 % : le texte d'un menu photographié reste lisible une fois agrandi, le fichier
 * passe de quelques Mo à quelques centaines de Ko, sous les 5 Mo du bucket.
 *
 * JPEG et non WebP : Safari sur iPhone ne sait pas produire de WebP depuis un canvas (il rendrait
 * du PNG, refusé par le bucket). Le passage par le canvas retire aussi les métadonnées de la
 * photo d'origine, dont la position GPS.
 *
 * HEIC : sur iPhone, le champ fichier `accept="image/*"` livre déjà du JPEG (iOS convertit à la
 * sélection). Ailleurs, la photo est décodée par le navigateur : un HEIC que le navigateur ne sait
 * pas lire (Chrome sur ordinateur) échoue ici, et la vignette passe en « Upload failed. ».
 */
const GRAND_COTE_PX = 1600;
const QUALITE_JPEG = 0.85;
export const TYPE_DES_PHOTOS = "image/jpeg" as const;

export async function reduirePhoto(fichier: Blob): Promise<Blob> {
  const image = await decoder(fichier);
  try {
    const { largeur, hauteur } = dimensions(image);
    const echelle = Math.min(1, GRAND_COTE_PX / Math.max(largeur, hauteur));
    const toile = document.createElement("canvas");
    toile.width = Math.round(largeur * echelle);
    toile.height = Math.round(hauteur * echelle);
    const contexte = toile.getContext("2d");
    if (contexte === null) {
      throw new Error("Canvas 2D indisponible");
    }
    contexte.drawImage(image, 0, 0, toile.width, toile.height);

    return await enJpeg(toile);
  } finally {
    if (image instanceof ImageBitmap) {
      image.close();
    }
  }
}

/* `createImageBitmap` d'abord (rapide, applique l'orientation de l'appareil photo) ; à défaut,
   une `<img>`, que certains navigateurs décodent mieux (HEIC dans Safari sur Mac). */
async function decoder(fichier: Blob): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(fichier, { imageOrientation: "from-image" });
  } catch {
    const adresse = URL.createObjectURL(fichier);
    try {
      const image = new Image();
      image.src = adresse;
      await image.decode();
      return image;
    } finally {
      URL.revokeObjectURL(adresse);
    }
  }
}

function dimensions(image: ImageBitmap | HTMLImageElement): { largeur: number; hauteur: number } {
  return image instanceof ImageBitmap
    ? { largeur: image.width, hauteur: image.height }
    : { largeur: image.naturalWidth, hauteur: image.naturalHeight };
}

function enJpeg(toile: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resoudre, rejeter) => {
    toile.toBlob(
      (blob) => {
        if (blob === null) {
          rejeter(new Error("Encodage JPEG impossible"));
          return;
        }
        resoudre(blob);
      },
      TYPE_DES_PHOTOS,
      QUALITE_JPEG,
    );
  });
}
