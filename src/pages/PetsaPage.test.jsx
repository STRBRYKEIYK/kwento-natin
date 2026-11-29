import { describe,it,expect,vi,afterEach } from 'vitest';
import { act,render,screen,waitFor,cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import PetsaPage from './PetsaPage.jsx';
import { DATES } from './petsaData.js';
vi.mock('../firebase.js',()=>({db:{},storage:{}}));
vi.mock('firebase/firestore',()=>({collection:vi.fn(),addDoc:vi.fn(),orderBy:vi.fn(),query:vi.fn(),serverTimestamp:vi.fn(),getDocs:vi.fn(async()=>({forEach(){}}))}));
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
describe('Firestore album playback',()=>{
  it('shows a remote video as a video with its image thumbnail and playable cloud URL',async()=>{
    const video={type:'video',url:'https://example.test/video.mp4',thumbnailUrl:'https://example.test/poster.jpg'};
    vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,json:async()=>({ok:true,albums:[{date:'2026-08-06',label:'Cloud album',place:'',desc:'',media:[video]}]})})));
    const user=userEvent.setup();
    const {container}=render(<MemoryRouter><PetsaPage/></MemoryRouter>);
    await user.click(await screen.findByRole('button',{name:/Cloud album/}));
    expect(screen.getByText('1 VIDEO')).toBeInTheDocument();
    const item=screen.getByRole('button',{name:'Video 1'});
    expect(item.querySelector('img')).toHaveAttribute('src',video.thumbnailUrl);
    await user.click(item);
    await waitFor(()=>expect(container.querySelector('video')).toHaveAttribute('src',video.url));
    expect(container.querySelector('video')).toHaveAttribute('poster',video.thumbnailUrl);
    expect(container.querySelector('video')).toHaveAttribute('controls');
  });
  it('keeps a date link on the correct album when the cloud list reorders without changing length',async()=>{
    let finish;
    vi.stubGlobal('fetch',vi.fn(()=>new Promise(resolve=>{finish=resolve;})));
    render(<MemoryRouter initialEntries={['/menu/petsa?date=2026-08-06']}><PetsaPage/></MemoryRouter>);
    expect(screen.getByRole('heading',{name:'Agosto 6'})).toBeInTheDocument();
    const albums=[...DATES].reverse().map(day=>({date:day.date,label:day.date==='2026-08-06'?'Cloud first date':'Cloud '+day.date,place:'',desc:'',media:[]}));
    await act(async()=>finish({ok:true,json:async()=>({ok:true,albums})}));
    await screen.findByRole('heading',{name:'Cloud first date'});
    expect(screen.queryByRole('heading',{name:'Cloud 2026-11-17'})).not.toBeInTheDocument();
  });
});
