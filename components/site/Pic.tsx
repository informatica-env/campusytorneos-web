import Image, { type ImageProps } from "next/image";
import { asset } from "@/lib/assets";

/** next/image con la resolucion de rutas de prueba/WordPress (lib/assets). */
export default function Pic({ src, alt, ...rest }: Omit<ImageProps, "src"> & { src: string }) {
  return <Image src={asset(src)} alt={alt ?? ""} {...rest} />;
}
