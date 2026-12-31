import { monochrome128by64BitmapHeader } from "./headers";
export const getEmptyConvertedImage = () => {
  const header = Buffer.from(monochrome128by64BitmapHeader());
  return Buffer.concat([header, Buffer.alloc(1024)]);
};
