import { Noto_Sans_KR } from "next/font/google";

// Imported by the KR layout only so US pages do not block on unused Korean CSS.
export const noto = Noto_Sans_KR({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-noto",
  display: "optional",
});
