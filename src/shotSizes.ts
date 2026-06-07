import type { ShotType } from "./types";

export type ShotSizeOption = {
  code: ShotType;
  nameFi: string;
  nameEn: string;
  image: string;
};

export const SHOT_SIZES: ShotSizeOption[] = [
  {
    code: "ELK",
    nameFi: "erikoislähikuva",
    nameEn: "extreme close-up",
    image: new URL("../kuvakoot/1. ELK (erikoislähikuva).PNG", import.meta.url).href,
  },
  {
    code: "LK",
    nameFi: "lähikuva",
    nameEn: "close-up",
    image: new URL("../kuvakoot/2. LK (lähikuva).PNG", import.meta.url).href,
  },
  {
    code: "PLK",
    nameFi: "puolilähikuva",
    nameEn: "medium close-up",
    image: new URL("../kuvakoot/3. PLK (puolilähikuva.PNG", import.meta.url).href,
  },
  {
    code: "PK",
    nameFi: "puolikuva",
    nameEn: "medium shot",
    image: new URL("../kuvakoot/4. PK (puolikuva).PNG", import.meta.url).href,
  },
  {
    code: "LPK",
    nameFi: "laaja puolikuva",
    nameEn: "medium wide shot",
    image: new URL("../kuvakoot/5. LPK (laaja puolikuva).PNG", import.meta.url).href,
  },
  {
    code: "LKK",
    nameFi: "laaja kokokuva",
    nameEn: "wide full shot",
    image: new URL("../kuvakoot/6. LKK (laaja kokokuva).PNG", import.meta.url).href,
  },
  {
    code: "YK",
    nameFi: "yleiskuva",
    nameEn: "wide shot",
    image: new URL("../kuvakoot/7. YK (yleiskuva).PNG", import.meta.url).href,
  },
];

export const ZOOM_PRESETS = ["14x", "24x", "25x", "27x", "40x"];

export const normalizeShotType = (shotType?: string): ShotType => {
  const normalized = shotType?.toUpperCase();
  if (normalized && SHOT_SIZES.some((shot) => shot.code === normalized)) {
    return normalized as ShotType;
  }

  const legacyMap: Record<string, ShotType> = {
    CU: "LK",
    MCU: "PLK",
    MS: "PK",
    WS: "YK",
    OTS: "PK",
  };

  return legacyMap[normalized ?? ""] ?? "LK";
};
