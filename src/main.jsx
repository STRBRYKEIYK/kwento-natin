import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LazyMotion, domAnimation, MotionConfig } from 'framer-motion';

const LetterApp = lazy(() => import('./letter/App.jsx'));
const LibraryPage = lazy(() => import('./pages/LibraryPage.jsx'));
const PetsaPage = lazy(() => import('./pages/PetsaPage.jsx'));
const OrasPage = lazy(() => import('./pages/OrasPage.jsx'));
const StarsPage = lazy(() => import('./pages/StarsPage.jsx'));
const RegaloGardenPage = lazy(() => import('./pages/RegaloGardenPage.jsx'));
const RegaloMomentsPage = lazy(() => import('./pages/RegaloMomentsPage.jsx'));
const RegaloChicaaaPage = lazy(() => import('./pages/RegaloChicaaaPage.jsx'));
const OneElevenPage = lazy(() => import('./pages/OneElevenPage.jsx'));
const ThreeThirtyThreePage = lazy(() => import('./pages/ThreeThirtyThreePage.jsx'));
const MatamisPage = lazy(() => import('./pages/MatamisPage.jsx'));
const HilingPage = lazy(() => import('./pages/HilingPage.jsx'));
const YakapPage = lazy(() => import('./pages/YakapPage.jsx'));
const HaponPage = lazy(() => import('./pages/HaponPage.jsx'));
const TabiPage = lazy(() => import('./pages/TabiPage.jsx'));
const PangakoPage = lazy(() => import('./pages/PangakoPage.jsx'));
const LegoHousePage = lazy(() => import('./pages/LegoHousePage.jsx'));
const LegoHouseModel = lazy(() => import('./pages/LegoHouseModel.jsx'));
const BiyahePage = lazy(() => import('./pages/BiyahePage.jsx'));
const BiyaheMotorcycle = lazy(() => import('./pages/BiyaheMotorcycle.jsx'));
const KwintasPage = lazy(() => import('./pages/KwintasPage.jsx'));
const LettersPage = lazy(() => import('./pages/LettersPage.jsx'));
const TicketsPage = lazy(() => import('./pages/TicketsPage.jsx'));
const PhotoboothPage = lazy(() => import('./pages/PhotoboothPage.jsx'));
const KwintasModel = lazy(() => import('./pages/KwintasModel.jsx'));
const AvocadoriaPage = lazy(() => import('./pages/AvocadoriaPage.jsx'));
const AvocadoriaModel = lazy(() => import('./pages/AvocadoriaModel.jsx'));
const AngKutobRoute = lazy(() => import('./pages/AngKutobRoute.jsx'));
const SideBySidePage = lazy(() => import('./pages/SideBySidePage.jsx'));
const SideBySideModels = lazy(() => import('./pages/SideBySideModels.jsx'));
const GantsilyoPage = lazy(() => import('./pages/GantsilyoPage.jsx'));
const GantsilyoModel = lazy(() => import('./pages/GantsilyoModel.jsx'));
const FourthMonthsaryPage = lazy(() => import('./pages/FourthMonthsaryPage.jsx'));
const TahananPage = lazy(() => import('./pages/TahananPage.jsx'));
const TahananRoom = lazy(() => import('./pages/TahananRoom.jsx'));
const PlakaPage = lazy(() => import('./pages/PlakaPage.jsx'));
const FamilyBiblePage = lazy(() => import('./pages/FamilyBiblePage.jsx'));
const UnfinishedListPage = lazy(() => import('./pages/UnfinishedListPage.jsx'));
const SaWakasPage = lazy(() => import('./pages/SaWakasPage.jsx'));
const LutongPagmamahalPage = lazy(() => import('./pages/LutongPagmamahalPage.jsx'));
const KabisadoPage = lazy(() => import('./pages/KabisadoPage.jsx'));
const MayIlawPage = lazy(() => import('./pages/MayIlawPage.jsx'));
const CarePackagePage = lazy(() => import('./pages/CarePackagePage.jsx'));
const MusubiPage = lazy(() => import('./pages/MusubiPage.jsx'));
const DitoLangAkoPage = lazy(() => import('./pages/DitoLangAkoPage.jsx'));
const DoomsdayDatePage = lazy(() => import('./pages/DoomsdayDatePage.jsx'));
const PahingaMunaPage = lazy(() => import('./pages/PahingaMunaPage.jsx'));
const MalingCaptionPage = lazy(() => import('./pages/MalingCaptionPage.jsx'));
const NakaReservePage = lazy(() => import('./pages/NakaReservePage.jsx'));
const UkayUkayPage = lazy(() => import('./pages/UkayUkayPage.jsx'));
const DoomsdayClockPage = lazy(() => import('./pages/DoomsdayClockPage.jsx'));
const DoomsdaySecretPage = lazy(() => import('./pages/DoomsdaySecretPage.jsx'));
const BoundTogetherPage = lazy(() => import('./pages/BoundTogetherPage.jsx'));
const LittleThingsPage = lazy(() => import('./pages/LittleThingsPage.jsx'));
const NewYear2027Page = lazy(() => import('./pages/NewYear2027Page.jsx'));
const OurLittleHomePage = lazy(() => import('./pages/OurLittleHomePage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<LibraryPage />} />
          <Route path="/menu/petsa" element={<PetsaPage />} />
          <Route path="/oras" element={<OrasPage />} />
          <Route path="/1212-stars" element={<StarsPage />} />
          <Route path="/regalo/garden" element={<RegaloGardenPage />} />
          <Route path="/regalo/moments" element={<RegaloMomentsPage />} />
          <Route path="/regalo/chicaaa" element={<RegaloChicaaaPage />} />
          <Route path="/one-minute-eleven-memories" element={<OneElevenPage />} />
          <Route path="/aircon" element={<ThreeThirtyThreePage />} />
          <Route path="/matamis" element={<MatamisPage />} />
          <Route path="/hiling" element={<HilingPage />} />
          <Route path="/yakap" element={<YakapPage />} />
          <Route path="/hapon" element={<HaponPage />} />
          <Route path="/tabi" element={<TabiPage />} />
          <Route path="/pangako" element={<PangakoPage />} />
          <Route path="/lego-house" element={<LegoHousePage houseStage={<LegoHouseModel />} />} />
          <Route path="/biyahe" element={<BiyahePage motorcycleStage={({ mode, moment }) => <BiyaheMotorcycle mode={mode} moment={moment} />} />} />
          <Route path="/kwintas" element={<KwintasPage necklaceStage={<Suspense fallback={null}><KwintasModel /></Suspense>} />} />
          <Route path="/letters" element={<LettersPage />} />
          <Route path="/tickets" element={<TicketsPage />} />
          <Route path="/photobooth" element={<PhotoboothPage />} />
          <Route path="/plaka" element={<PlakaPage />} />
          <Route path="/family-bible" element={<FamilyBiblePage />} />
          <Route path="/unfinished-list" element={<UnfinishedListPage />} />
          <Route path="/unfinished-list/" element={<UnfinishedListPage />} />
          <Route path="/sa-wakas" element={<SaWakasPage />} />
          <Route path="/sa-wakas/" element={<SaWakasPage />} />
          <Route path="/lutong-pagmamahal" element={<LutongPagmamahalPage />} />
          <Route path="/kabisado" element={<KabisadoPage />} />
          <Route path="/kabisado/" element={<KabisadoPage />} />
          <Route path="/may-ilaw" element={<MayIlawPage />} />
          <Route path="/may-ilaw/" element={<MayIlawPage />} />
          <Route path="/care-package" element={<CarePackagePage />} />
          <Route path="/care-package/" element={<CarePackagePage />} />
          <Route path="/musubi" element={<MusubiPage />} />
          <Route path="/musubi/" element={<MusubiPage />} />
          <Route path="/dito-lang-ako" element={<DitoLangAkoPage />} />
          <Route path="/dito-lang-ako/" element={<DitoLangAkoPage />} />
          <Route path="/doomsday-date" element={<DoomsdayDatePage />} />
          <Route path="/doomsday-date/" element={<DoomsdayDatePage />} />
          <Route path="/pahinga-muna" element={<PahingaMunaPage />} />
          <Route path="/pahinga-muna/" element={<PahingaMunaPage />} />
          <Route path="/maling-caption" element={<MalingCaptionPage />} />
          <Route path="/maling-caption/" element={<MalingCaptionPage />} />
          <Route path="/naka-reserve-sayo" element={<NakaReservePage />} />
          <Route path="/naka-reserve-sayo/" element={<NakaReservePage />} />
          <Route path="/ukay-ukay" element={<UkayUkayPage />} />
          <Route path="/ukay-ukay/" element={<UkayUkayPage />} />
        <Route path="/doomsday-clock" element={<DoomsdayClockPage />} />
        <Route path="/doomsday-clock/" element={<DoomsdayClockPage />} />
        <Route path="/doomsday-secret" element={<DoomsdaySecretPage />} />
        <Route path="/doomsday-secret/" element={<DoomsdaySecretPage />} />
        <Route path="/bound-together" element={<BoundTogetherPage />} />
        <Route path="/bound-together/" element={<BoundTogetherPage />} />
        <Route path="/little-things" element={<LittleThingsPage />} />
        <Route path="/little-things/" element={<LittleThingsPage />} />
        <Route path="/new-year-2027" element={<NewYear2027Page />} />
        <Route path="/new-year-2027/" element={<NewYear2027Page />} />
        <Route path="/our-little-home" element={<OurLittleHomePage />} />
        <Route path="/our-little-home/" element={<OurLittleHomePage />} />
          <Route path="/avocadoria" element={<AvocadoriaPage modelStage={({ opened, onOpen }) => <AvocadoriaModel opened={opened} onOpen={onOpen} />} />} />
          <Route path="/angkutob" element={<AngKutobRoute />} />
          <Route path="/four-months" element={<FourthMonthsaryPage />} />
          <Route path="/tahanan" element={<TahananPage roomStage={props => <Suspense fallback={props.fallback || null}><TahananRoom {...props} /></Suspense>} />} />
          <Route path="/gantsilyo" element={<GantsilyoPage modelStage={<Suspense fallback={null}><GantsilyoModel /></Suspense>} />} />
          <Route path="/sidebyside" element={<SideBySidePage modelStage={({ together }) => <Suspense fallback={null}><SideBySideModels together={together} /></Suspense>} />} />
          <Route path="/333" element={<Navigate to="/aircon" replace />} />
          <Route path="/third" element={
            <MotionConfig reducedMotion="user">
              <LazyMotion features={domAnimation} strict>
                <LetterApp />
              </LazyMotion>
            </MotionConfig>
          } />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </React.StrictMode>,
);
