import { initApp } from '@freeappstore/sdk';
import { type NavItem, Shell } from '@freeappstore/sdk/ui';
import { useEffect, useState } from 'react';
import { LABS } from './data/labs';
import { addTo, useProgress } from './lib/progress';
import { Garden } from './screens/Garden';
import { Learn } from './screens/Learn';
import { Quiz } from './screens/Quiz';
import { TryIt } from './screens/TryIt';
import { Icon, ICONS } from './ui';

export const fas = initApp({ appId: 'how-plants-work' });

const nav: NavItem[] = [
  { label: 'Learn', href: '/', title: 'How plants work', icon: <Icon d={ICONS.learn} /> },
  { label: 'Garden', href: '/garden', title: 'Garden', icon: <Icon d={ICONS.garden} /> },
  { label: 'Quiz', href: '/quiz', title: 'Quiz', icon: <Icon d={ICONS.quiz} /> },
  { label: 'Try it', href: '/try', title: 'Try it at home', icon: <Icon d={ICONS.tryIt} /> },
];

export default function App() {
  const [path, setPath] = useState(location.pathname);
  const { value, saving } = useProgress();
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
      headerActions={lab ? (
        <button type="button" onClick={() => go('/')} className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-xl border-0 bg-transparent px-2 text-base font-bold text-accent">
          <Icon d={ICONS.back} className="size-5" /> Back to the plant
        </button>
      ) : undefined}
      about="Hands-on lessons about how plants live, for children of about 7 to 11. No account, no adverts and no tracking. Progress stays on this device."
    >
      {!saving ? <p role="status" className="m-0 bg-warning-soft px-4 py-2 text-center text-base">Your progress is not being saved on this device, but you can still play.</p> : null}
      {lab ? (
        <lab.Screen
          key={lab.id}
          done={value.labs.includes(lab.id)}
          onDone={() => addTo('labs', lab.id)}
          onNext={() => go(following ? `/lab/${following.id}` : '/')}
          nextName={following ? `Next: ${following.name}` : 'See your flower'}
        />
      ) : path === '/garden' ? <Garden /> : path === '/quiz' ? <Quiz go={go} /> : path === '/try' ? <TryIt /> : <Learn go={go} />}
    </Shell>
  );
}
