import { useTheme } from '@freeappstore/sdk/hooks';
import { getPwaInstallState, mountPwaUpdates, requestPwaInstall, subscribePwaInstall } from '@freeappstore/sdk/pwa';
import { ConfirmDialog, PageHeader, TEXT_SIZES, type TextSize, useTextSize } from '@freeappstore/sdk/ui';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { resetProgress, useProgress } from '../lib/progress';
import { TopBar } from '../topbar';
import { Button, Pick, Screen } from '../ui';

type Tab = 'look' | 'app' | 'about';
const link = 'inline-flex min-h-11 items-center text-base font-semibold text-accent underline';
const Label = ({ children }: { children: string }) => <h2 className="m-0 mb-1 text-base leading-tight font-bold">{children}</h2>;

/** The Shell's Settings page is taller than a phone, so this one splits the same things over three tabs. */
export function Settings({ leave }: { leave: () => void }) {
  const [tab, setTab] = useState<Tab>('look');
  const [asking, setAsking] = useState(false);
  const { preference, setPreference } = useTheme();
  const { size, setSize } = useTextSize();
  const { value } = useProgress();
  const updates = useRef<HTMLDivElement>(null);
  useEffect(() => (tab === 'look' && updates.current ? mountPwaUpdates(updates.current) : undefined), [tab]);
  const install = useSyncExternalStore(subscribePwaInstall, getPwaInstallState, () => 'unavailable' as const);
  const started = value.labs.length + value.tried.length + value.seeds.length + value.bestQuiz + (value.beds?.length ?? 0) > 0;

  return (
    <Screen narrow>
      <PageHeader title="Settings" />
      <TopBar title="Settings" back={{ label: 'Close settings', onClick: leave }} />
      <div className="flex"><Pick<Tab> label="Settings pages" value={tab} options={[{ id: 'look', name: 'Look' }, { id: 'app', name: 'Install' }, { id: 'about', name: 'About' }]} onPick={setTab} /></div>
      {tab === 'look' ? (
        <div className="grid gap-3 landscape:grid-cols-2 landscape:items-start short:gap-2">
          <section aria-label="App updates" className="landscape:row-span-2"><div ref={updates} /></section>
          <div><Label>Theme</Label><Pick label="Theme" value={preference} options={[{ id: 'system', name: 'Same as device' }, { id: 'light', name: 'Light' }, { id: 'dark', name: 'Dark' }]} onPick={setPreference} /></div>
          <div><Label>Text size</Label><Pick<TextSize> label="Text size" value={size} options={TEXT_SIZES.map((t) => ({ id: t.value, name: t.value === 'default' ? 'Normal' : t.value === 'xl' ? 'Extra' : t.label }))} onPick={setSize} /><p className="m-0 mt-1 text-[0.95rem] text-muted short:hidden">Bigger text may need some scrolling.</p></div>
        </div>
      ) : tab === 'app' ? (
        <div className="flex flex-col items-start gap-3 text-base leading-snug short:gap-1">
          <p className="m-0">On an iPhone or iPad, open this page in Safari, tap Share, then Add to Home Screen. On other devices, look for Install in the browser menu.</p>
          {install !== 'unavailable' ? <Button disabled={install === 'prompting'} onClick={() => void requestPwaInstall()}>Install the app</Button> : null}
          <a className={link} href="https://freeappstore.online/install" target="_blank" rel="noreferrer">Steps for every device</a>
        </div>
      ) : (
        <div className="flex flex-col items-start gap-2 text-base leading-snug short:gap-1">
          <p className="m-0">Hands-on lessons about how plants live, for children of about 7 to 11. Free, with no account, no adverts and no tracking. Progress stays on this device.</p>
          <div className="flex flex-wrap gap-x-6">
            <a className={link} href="https://freeappstore.online/apps/how-plants-work" target="_blank" rel="noreferrer">How Plants Work on FreeAppStore</a>
            <a className={link} href="https://freeappstore.online/your-data" target="_blank" rel="noreferrer">Where your data is kept</a>
          </div>
          <Button tone="plain" disabled={!started} onClick={() => setAsking(true)}>Start over</Button>
        </div>
      )}
      <ConfirmDialog
        open={asking}
        title="Start over?"
        message="This clears your petals, garden, quiz score and experiments on this device. You cannot undo it."
        confirmLabel="Start over"
        variant="danger"
        onCancel={() => setAsking(false)}
        onConfirm={() => {
          resetProgress();
          setAsking(false);
        }}
      />
    </Screen>
  );
}
