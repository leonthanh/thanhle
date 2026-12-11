// Hình quái vật của giáo viên, tách từ file HTML gốc. aspect = cao / rộng.
import mascot from "./assets/monster-body-parts/mascot.png";
import bodyImage from "./assets/monster-body-parts/body.png";
import headImage from "./assets/monster-body-parts/head.png";
import earImage from "./assets/monster-body-parts/ear.png";
import eyeImage from "./assets/monster-body-parts/eye.png";
import noseImage from "./assets/monster-body-parts/nose.png";
import mouthImage from "./assets/monster-body-parts/mouth.png";
import armImage from "./assets/monster-body-parts/arm.png";
import kneeImage from "./assets/monster-body-parts/knee.png";
import toeImage from "./assets/monster-body-parts/toe.png";
import shoulderImage from "./assets/monster-body-parts/shoulder.png";
import handImage from "./assets/monster-body-parts/hand.png";
import legImage from "./assets/monster-body-parts/leg.png";

export const MASCOT = mascot;

export const MONSTER_IMAGES = {
  body: { src: bodyImage, aspect: 1.1127 },
  head: { src: headImage, aspect: 1.089 },
  ear: { src: earImage, aspect: 1.2773 },
  eye: { src: eyeImage, aspect: 0.9084 },
  nose: { src: noseImage, aspect: 0.7647 },
  mouth: { src: mouthImage, aspect: 0.5915 },
  arm: { src: armImage, aspect: 2.4857 },
  knee: { src: kneeImage, aspect: 1.0062 },
  toe: { src: toeImage, aspect: 1.1504 },
  shoulder: { src: shoulderImage, aspect: 0.8851 },
  hand: { src: handImage, aspect: 1.175 },
  leg: { src: legImage, aspect: 2.1154 },
};
