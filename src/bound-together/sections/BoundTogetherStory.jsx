import { PhotoLightbox } from '../components/PhotoLightbox.jsx';
import { STORY_CONTENT } from '../config/storyContent.js';
import { Chapter03MidnightMemory } from './Chapter03MidnightMemory.jsx';
import { Chapter04BraceletUnveiling } from './Chapter04BraceletUnveiling.jsx';
import { Chapter05Matthew } from './Chapter05Matthew.jsx';
import { Chapter06Philippians } from './Chapter06Philippians.jsx';
import { Chapter07WornTogether } from './Chapter07WornTogether.jsx';
import { Chapter08NecklacesBracelets } from './Chapter08NecklacesBracelets.jsx';
import { Chapter09TitaBeth } from './Chapter09TitaBeth.jsx';
import { Chapter10FuturePrayedFor } from './Chapter10FuturePrayedFor.jsx';
import { Chapter11FinalLoveLetter } from './Chapter11FinalLoveLetter.jsx';
import { Chapter12FinalScreen } from './Chapter12FinalScreen.jsx';

export default function BoundTogetherStory({
  lightboxIndex,
  onOpenPhoto,
  onClosePhoto,
  onSelectPhotoIndex,
  onRereadLetter,
  onRevisitBracelets,
  onReturnStart,
}) {
  return (
    <>
      <Chapter03MidnightMemory onOpenPhoto={onOpenPhoto} />
      <Chapter04BraceletUnveiling />
      <Chapter05Matthew />
      <Chapter06Philippians />
      <Chapter07WornTogether />
      <Chapter08NecklacesBracelets />
      <Chapter09TitaBeth />
      <Chapter10FuturePrayedFor />
      <Chapter11FinalLoveLetter />
      <Chapter12FinalScreen
        onRereadLetter={onRereadLetter}
        onRevisitBracelets={onRevisitBracelets}
        onReturnStart={onReturnStart}
      />
      <PhotoLightbox
        photos={STORY_CONTENT.chapter03.photos}
        activeIndex={lightboxIndex}
        onClose={onClosePhoto}
        onSelectIndex={onSelectPhotoIndex}
      />
    </>
  );
}
