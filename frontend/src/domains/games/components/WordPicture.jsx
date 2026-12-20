import React from "react";
import { wordArt } from "../wordArt";

const WordPicture = ({ band, word, size = "large" }) => {
  const src = wordArt(band, word);
  return src
    ? <img className={`vocab-art vocab-art--${size}`} src={src} alt="" draggable="false" data-testid={`art-${word}`} />
    : null;
};

export default WordPicture;
