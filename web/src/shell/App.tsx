import { useEffect, useRef, useState } from 'react';
import { usePinned } from './pinned';
import { markSongUsed } from '../data/songused';
import type { ReactNode } from 'react';
import type { Conductor } from '../audio/conductor/conductor';
import { Account } from '../screens/Account';
import { AddSong } from '../screens/AddSong';
import { Look } from '../screens/Look';
import { ProfilePage } from '../screens/ProfilePage';
import { SingPage } from '../screens/SingPage';
import { SongList } from '../screens/SongList';
import { CancelPlan } from '../screens/CancelPlan';
import { GroupPage } from '../screens/GroupPage';
import { SongScreen } from '../screens/SongScreen';
import { PractiseLine } from '../screens/PractiseLine';
import { SpeakSing } from '../screens/SpeakSing';
import { FreeSing } from '../screens/FreeSing';
import { SendTake } from '../screens/SendTake';
import { SoundCheck } from '../screens/SoundCheck';
import { LearnArea, LearnPage, LessonScreen } from '../screens/Learn';
import { ProgramPick, ProgramProgress } from '../screens/Programs';
import { PastWeeks, WeekWrapUp } from '../screens/Weeks';
import { MonthByMonth } from '../screens/Months';
import { KindTakes } from '../screens/Library';
import { LibraryPage, type Kind } from '../screens/LibraryHome';
import { PlaylistPage, PlaylistRun } from '../screens/Playlist';
import { Settings } from '../screens/Settings';
import { AddCoach, CoachAct, CoachTalk, YourCoaches } from '../screens/Coaches';
import { CoachAddStudent, CoachAssign, CoachMessage, CoachSideGate, CoachStudent, CoachStudents, CoachTake, type Tab as CsTab } from '../screens/CoachSide';
import { TrainPage } from '../screens/TrainPage';
import { TrainCategory } from '../screens/TrainCategory';
import { TakeFullNote } from '../ui/TakeFullNote';
import { ExerciseScreen } from '../screens/ExerciseScreen';
import { MineEdit } from '../screens/MineEdit';
import { MineList } from '../screens/MineList';
import { ExerciseTakes } from '../screens/ExerciseTakes';
import { TabBar } from '../ui/TabBar';
import { Start } from '../screens/Start';
import { ChangeSession } from '../screens/ChangeSession';
import { PreparePerformance } from '../screens/Performance';
import { Tour } from '../ui/Tour';
import { SetUpScreen } from '../screens/SetUpScreen';
import { HomePage } from '../screens/HomePage';
import { DeleteAccount } from '../screens/DeleteAccount';
import { PartSongs } from '../screens/PractisePart';
import { EditParts, PartPractice, PartsList, SongSwitch } from '../screens/SongParts';
import { Billing } from '../screens/Billing';
import { Team } from '../screens/Team';
import type { AreaId } from '../core/lessons';
import { ConductorContext } from './conductor-context';
import { Help } from '../screens/Help';
import { Hello } from '../screens/Hello';
import { Assistant } from '../ui/Assistant';
import { TopPicture } from '../ui/Avatar';
import { CAT_ROUTE, COACH_ACT_ROUTE, CS_ASSIGN, CS_MESSAGE, CS_STUDENT, CS_TAKE, COACH_ROUTE, LEARN_AREA_ROUTE, LESSON_ROUTE, LEVEL_ROUTE, PART_ROUTE, PART_EDIT_ROUTE, PART_PRACTICE_ROUTE, current, EX_ROUTE, MINE_EDIT_ROUTE, EX_TAKES_ROUTE, KIND_ROUTE, LIB_SEND_ROUTE, LINE_ROUTE, PLAYLIST_ROUTE, PLAYLIST_PLAY_ROUTE, navigate, onRoute, ROUTINE_ROUTE, SEND_ROUTE, SONG_ROUTE, SPEAK_ROUTE, tabOf, type Route } from './router';
import { LevelCheckPage } from '../screens/Levels';
import { XpPage } from '../screens/XpPage';
import { CoachMe } from '../screens/CoachMe';
import { ContentMedia } from '../screens/ContentMedia';

/* The one screen registry (RULEBOOK 4, Screens). */
const SCREENS: Record<string, () => ReactNode> = {
  '/home': () => <HomePage />,
  '/train': () => <TrainPage />,
  '/train/mine/list': () => <MineList />,
  '/sing': () => <SingPage />,
  '/learn': () => <LearnPage />,
  '/library': () => <LibraryPage />,
  '/library/takes': () => <LibraryPage start="takes" />,
  '/profile': () => <ProfilePage />,
  '/profile/settings': () => <Settings />,
  '/profile/coaches': () => <YourCoaches />,
  '/profile/coaches/add': () => <AddCoach />,
  '/profile/coach-side': () => <CoachSideGate><CoachStudents /></CoachSideGate>,
  '/profile/coach-side/add': () => <CoachSideGate><CoachAddStudent /></CoachSideGate>,
  '/profile/sound-check': () => <SoundCheck />,
  '/profile/account': () => <Account />,
  '/profile/look': () => <Look />,
  '/sing/learn': () => <SongList />,
  '/sing/learn/add': () => <AddSong />,
  '/sing/free': () => <FreeSing />,
  '/home/start': () => <Start />,
  '/home/change': () => <ChangeSession />,
  '/home/perform': () => <PreparePerformance />,
  '/home/hello': () => <Hello />,
  '/profile/account/new': () => <Account start="new" />,
  '/profile/setup': () => <SetUpScreen />,
  '/profile/account/delete': () => <DeleteAccount />,
  '/sing/part': () => <PartSongs />,
  '/profile/team': () => <Team />,
  '/profile/billing': () => <Billing />,
  '/profile/billing/cancel': () => <CancelPlan />,
  '/profile/group': () => <GroupPage />,
  '/profile/programs': () => <ProgramPick />,
  '/profile/program': () => <ProgramProgress />,
  '/home/week': () => <WeekWrapUp />,
  '/profile/progress': () => <MonthByMonth />,
  '/profile/progress/weeks': () => <PastWeeks />,
  '/profile/help': () => <Help />,
  '/profile/xp': () => <XpPage />,
  '/home/session': () => <CoachMe />,
  /* Find your range from Home stays under Home (Build 18, Part 2, item 5) */
  '/home/range': () => <ExerciseScreen id="rangecheck" home />,
  '/profile/content': () => <ContentMedia />,
};

function screenFor(route: Route): ReactNode {
  const song = SONG_ROUTE.exec(route);
  if (song) return <SongScreen id={song[1]} top={<SongSwitch id={song[1]} side="whole" />} />;
  const line = LINE_ROUTE.exec(route);
  if (line) return <PractiseLine id={line[1]} />;
  const speak = SPEAK_ROUTE.exec(route);
  if (speak) return <SpeakSing id={speak[1]} />;
  const send = SEND_ROUTE.exec(route);
  if (send) return <SendTake id={send[1]} takeId={send[2]} />;
  const ex = EX_ROUTE.exec(route);
  if (ex) return <ExerciseScreen id={ex[1]} />;
  const mineEdit = MINE_EDIT_ROUTE.exec(route);
  if (mineEdit) return <MineEdit key={route} rowId={mineEdit[1]} />;
  const takes = EX_TAKES_ROUTE.exec(route);
  if (takes) return <ExerciseTakes id={takes[1]} />;
  const libSend = LIB_SEND_ROUTE.exec(route);
  if (libSend) return <SendTake id="" takeId={libSend[1]} from="library" />;
  /* the coach-side preview (Build 16, Part 8) */
  const csTake = CS_TAKE.exec(route);
  if (csTake) return <CoachSideGate><CoachTake key={route} id={csTake[1]} take={csTake[2]} /></CoachSideGate>;
  const csAssign = CS_ASSIGN.exec(route);
  if (csAssign) return <CoachSideGate><CoachAssign key={route} id={csAssign[1]} /></CoachSideGate>;
  const csMsg = CS_MESSAGE.exec(route);
  if (csMsg) return <CoachSideGate><CoachMessage key={route} id={csMsg[1]} /></CoachSideGate>;
  const csStudent = CS_STUDENT.exec(route);
  if (csStudent) return <CoachSideGate><CoachStudent key={csStudent[1]} id={csStudent[1]} tab={(csStudent[2] ?? 'overview') as CsTab} /></CoachSideGate>;
  const act = COACH_ACT_ROUTE.exec(route);
  if (act) return <CoachAct key={route} id={act[1]} act={act[2] as 'pause' | 'stop'} />;
  const coach = COACH_ROUTE.exec(route);
  if (coach) return <CoachTalk id={coach[1]} />;
  const run = PLAYLIST_PLAY_ROUTE.exec(route);
  if (run) return <PlaylistRun id={run[1]} />;
  const playlist = PLAYLIST_ROUTE.exec(route);
  if (playlist) return <PlaylistPage id={playlist[1]} />;
  const kind = KIND_ROUTE.exec(route);
  if (kind) return <KindTakes kind={kind[1] as Kind} />;
  const partOf = PART_ROUTE.exec(route);
  if (partOf) return <PartsList id={partOf[1]} />;
  const partEdit = PART_EDIT_ROUTE.exec(route);
  if (partEdit) return <EditParts id={partEdit[1]} />;
  const partPractice = PART_PRACTICE_ROUTE.exec(route);
  if (partPractice) return <PartPractice id={partPractice[1]} part={partPractice[2]} />;
  const area = LEARN_AREA_ROUTE.exec(route);
  if (area) return <LearnArea id={area[1] as AreaId} />;
  const lesson = LESSON_ROUTE.exec(route);
  if (lesson) return <LessonScreen id={lesson[1]} />;
  const lv = LEVEL_ROUTE.exec(route);
  if (lv) return <LevelCheckPage n={Number(lv[1])} />;
  const cat = CAT_ROUTE.exec(route);
  if (cat) return <TrainCategory id={cat[1]} />;
  const step = ROUTINE_ROUTE.exec(route);
  if (step) return <ExerciseScreen routine={step[1]} step={Number(step[2])} />;
  return SCREENS[route]();
}

/* a song opened to learn or practice is a song used (Sing's Recent: Robert, 14 Dec, Build 16): by a tap, and on the
   screen the app opens on (a link, a reload) */
function markIfSong(to: string): void {
  const song = SONG_ROUTE.exec(to) ?? LINE_ROUTE.exec(to) ?? SPEAK_ROUTE.exec(to) ?? PART_ROUTE.exec(to) ?? PART_EDIT_ROUTE.exec(to) ?? PART_PRACTICE_ROUTE.exec(to);
  if (song) markSongUsed(song[1]);
}

export function App(props: { conductor: Conductor }) {
  const [route, setRoute] = useState<Route>(current);
  /* Build 20: each address change draws the screen afresh, even when two changes land before the first is handled and
     the address ends where it began (Start, then Back at once: the screen used to stay as it was and miss the return) */
  const [visit, setVisit] = useState(0);
  const mainRef = useRef<HTMLElement>(null);
  usePinned(mainRef, route + '#' + visit);

  useEffect(() => markIfSong(current()), []);
  useEffect(
    () =>
      onRoute((to, why) => {
        /* leaving a screen, by tab, by link or by Back: silence first */
        props.conductor.leave(why);
        markIfSong(to);
        setRoute(to);
        setVisit((v) => v + 1);
        window.scrollTo(0, 0);
      }),
    [props.conductor],
  );

  return (
    <ConductorContext.Provider value={props.conductor}>
      <div className="app">
        <main className="screen" ref={mainRef} key={route + '#' + visit} data-screen={route}>
          {/* your picture, in the top corner of every screen: the way to the profile (Robert, 13 Dec; every screen,
              not only the tabs' own, 19 Dec), never while singing */}
          <TopPicture route={route} />
          {/* the takes-full note sits in the page, above its content, so it never draws over the header */}
          <TakeFullNote />
          {screenFor(route)}
        </main>
        {/* the menu on every screen, so anywhere is one tap away (Robert, 13 Nov);
            leaving by it stops the sound and the mic at once (onRoute, above) */}
        {/* the assistant: one button on every screen, never while singing (Big build 5) */}
        <Assistant route={route} />
        {/* the short tour after the start's questions, and from Help (Build 15, Part 4) */}
        <Tour route={route} />
        <TabBar active={tabOf(route)} onPick={(t) => navigate(('/' + t) as Route, 'tab')} />
      </div>
    </ConductorContext.Provider>
  );
}
