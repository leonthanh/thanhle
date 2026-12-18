import { IX_BAND_35_UNITS } from "./ixBand35Data";
import { IX_BAND_45_UNITS } from "./ixBand45Data";
import { IX_BAND_56_UNITS } from "./ixBand56Data";
import { IX_BAND_67_UNITS } from "./ixBand67Data";
import { GATEWAY_B1_UNITS } from "./gatewayB1Data";
import { MINDSET1_UNITS } from "./mindset1Data";
import { MINDSET2_UNITS } from "./mindset2Data";
import { MINDSET3_UNITS } from "./mindset3Data";
import { PREPARE1_UNITS } from "./prepare1Data";
import { PREPARE2_UNITS } from "./prepare2Data";
import { PREPARE3_UNITS } from "./prepare3Data";
import { PREPARE4_UNITS } from "./prepare4Data";
import { PREPARE5_UNITS } from "./prepare5Data";
import { ORANGE_STARTERS_UNITS } from "./orangeStartersData";
import { ORANGE_MOVERS_UNITS } from "./orangeMoversData";
import { ORANGE_FLYERS_UNITS } from "./orangeFlyersData";
import { ORANGE_KET_UNITS } from "./orangeKetData";
import { ORANGE_PET_UNITS } from "./orangePetData";

// Mỗi band có bộ unit riêng. id cũng là tiền tố khóa trong sổ lỗi sai ("ix35:word").
export const VOCAB_BANDS = Object.freeze({
  ost: { id: "ost", label: "Orange Starters", units: ORANGE_STARTERS_UNITS },
  omv: { id: "omv", label: "Orange Movers", units: ORANGE_MOVERS_UNITS },
  ofl: { id: "ofl", label: "Orange Flyers", units: ORANGE_FLYERS_UNITS },
  oke: { id: "oke", label: "Orange KET", units: ORANGE_KET_UNITS },
  ope: { id: "ope", label: "Orange PET", units: ORANGE_PET_UNITS },
  ms1: { id: "ms1", label: "Mindset for IX 1", units: MINDSET1_UNITS },
  pr4: { id: "pr4", label: "Prepare 4", units: PREPARE4_UNITS },
  pr5: { id: "pr5", label: "Prepare 5", units: PREPARE5_UNITS },
  pr1: { id: "pr1", label: "Prepare 1", units: PREPARE1_UNITS },
  pr2: { id: "pr2", label: "Prepare 2", units: PREPARE2_UNITS },
  pr3: { id: "pr3", label: "Prepare 3", units: PREPARE3_UNITS },
  ms2: { id: "ms2", label: "Mindset for IX 2", units: MINDSET2_UNITS },
  ms3: { id: "ms3", label: "Mindset for IX 3", units: MINDSET3_UNITS },
  ix35: { id: "ix35", label: "IX Band 3.5-4.5", units: IX_BAND_35_UNITS },
  ix45: { id: "ix45", label: "IX Band 4-5", units: IX_BAND_45_UNITS },
  ix56: { id: "ix56", label: "IX Band 5-6.5", units: IX_BAND_56_UNITS },
  ix67: { id: "ix67", label: "IX Band 6.5-7.5", units: IX_BAND_67_UNITS },
  gwb1: { id: "gwb1", label: "Gateway B1+", units: GATEWAY_B1_UNITS },
});

export const DEFAULT_BAND = "ix35";

export const getBand = (id) => VOCAB_BANDS[id] || VOCAB_BANDS[DEFAULT_BAND];
export const getBandWords = (id) => getBand(id).units.flatMap((unit) => unit.words);
