import { initApp } from '@freeappstore/sdk';
import { type NavItem, Shell } from '@freeappstore/sdk/ui';
import { useEffect, useRef, useState } from 'react';
import { LABS } from './data/labs';
import { addTo, useProgress } from './lib/progress';
import { Garden } from './screens/Garden';
import { Learn } from './screens/Learn';
import { Quiz } from './screens/Quiz';
import { Settings } from './screens/Settings';
import { TryIt } from './screens/TryIt';
import { Words } from './screens/Words';
import { TopSlot } from './topbar';
import { Icon, ICONS } from './ui';

export const fas = initApp({ appId: 'how-plants-work' });

const nav: NavItem[] = [
  { label: 'Learn', href: '/', title: 'How plants work', icon: <Icon d={ICONS.learn} /> },
  { label: 'Garden', href: '/garden', title: 'Garden', icon: <Icon d={ICONS.garden} /> },
  { label: 'Quiz', href: '/quiz', title: 'Quiz', icon: <Icon d={ICONS.quiz} /> },
  { label: 'Try it', href: '/try', title: 'Try it at home', icon: <Icon d={ICONS.tryIt} /> },
  { label: 'Words', href: '/words', title: 'Plant words', icon: <Icon d={ICONS.words} /> },
];

export default function App() {
  const [path, setPath] = useState(location.pathname);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const { value, saving } = useProgress();
  const before = useRef('/');
  if (path !== '/settings') before.current = path;
  useEffect(() => {
    const sync = () => setPath(location.pathname);
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  const go = (href: string) => {
    history.pushState(null, '', href);
    setPath(location.pathname);
  };

  const index = LABS.findIndex((lab) => path === `/lab/${lab.id}`);
  const lab = LABS[index];
  useEffect(() => {
    if (lab) document.title = `${lab.name} | How Plants Work`;
  }, [lab]);
  const following = lab && (LABS.slice(index + 1).find((l) => !value.labs.includes(l.id)) ?? LABS.find((l) => l.id !== lab.id && !value.labs.includes(l.id)));

  return (
    <Shell
      app={fas}
      appName="How Plants Work"
      nav={nav}
      navPlacement="bottom"
      onNavigate={go}
      profileHref="/settings"
      headerAppearance={false}
      // Phones get the whole width beside the settings button, less the bar's own gaps.
      headerActions={<div ref={setSlot} className="flex min-h-11 w-[calc(100vw-max(8px,env(safe-area-inset-left,0px))-max(8px,env(safe-area-inset-right,0px))-53px)] items-center lg:w-auto" />}
    >
      <TopSlot.Provider value={slot}>
        {!saving ? <p role="status" className="m-0 bg-warning-soft px-4 py-1 text-center text-[0.95rem]">Progress is not being saved on this device.</p> : null}
        {lab ? (
          <lab.Screen
            key={lab.id}
            done={value.labs.includes(lab.id)}
            onDone={() => addTo('labs', lab.id)}
            onNext={() => go(following ? `/lab/${following.id}` : '/')}
            onLeave={() => go('/')}
            nextName={following ? `Next: ${following.name}` : 'See your flower'}
          />
        ) : path === '/garden' ? <Garden /> : path === '/quiz' ? <Quiz go={go} /> : path.startsWith('/try') ? <TryIt id={path.split('/')[2]} go={go} /> : path === '/words' ? <Words /> : path === '/settings' ? <Settings leave={() => go(before.current)} /> : <Learn go={go} />}
      </TopSlot.Provider>
    </Shell>
  );
}
