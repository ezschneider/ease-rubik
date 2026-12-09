import { useMemo, useState } from 'react';
import { applyMoves, createSolved, seededScramble, solveByStages } from './cube';
import type { Speed } from './scene';
import { ptBR } from './i18n/pt-BR.ts';
import { clearSession, loadSession, saveSession } from './components/storage.ts';
import { useReducedMotion } from './components/useReducedMotion.ts';
import { HomePage } from './pages/HomePage.tsx';
import { SetupPage } from './pages/SetupPage.tsx';
import { StepPage } from './pages/StepPage.tsx';
import { FinishPage } from './pages/FinishPage.tsx';

type Screen = 'home' | 'setup' | 'step' | 'finish';

const newSeed = () => Math.floor(Math.random() * 2 ** 31);

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [seed, setSeed] = useState(newSeed);
  const [stageIndex, setStageIndex] = useState(0);
  const [speed, setSpeed] = useState<Speed>(1);
  const [colorBlind, setColorBlind] = useState(false);
  const [saved, setSaved] = useState(loadSession);
  const reducedMotion = useReducedMotion();

  const scrambled = useMemo(() => applyMoves(createSolved(), seededScramble(seed)), [seed]);
  const stages = useMemo(() => solveByStages(scrambled), [scrambled]);
  const stageBase = useMemo(() => {
    let state = scrambled;
    for (let i = 0; i < stageIndex && i < stages.length; i++) state = applyMoves(state, stages[i].moves);
    return state;
  }, [scrambled, stageIndex, stages]);

  const goToStage = (index: number) => {
    setStageIndex(index);
    saveSession({ seed, stageIndex: index });
    setSaved({ seed, stageIndex: index });
    setScreen('step');
  };

  const startNew = () => {
    setSeed(newSeed());
    setStageIndex(0);
    setScreen('setup');
  };

  const resume = () => {
    if (!saved) return;
    setSeed(saved.seed);
    setStageIndex(Math.min(Math.max(saved.stageIndex, 0), 7));
    setScreen('step');
  };

  const finish = () => {
    clearSession();
    setSaved(null);
    setScreen('finish');
  };

  const stage = stages[stageIndex];

  return (
    <div className="app">
      <header className="topbar">
        <label className="toggle">
          <input type="checkbox" checked={colorBlind} onChange={(e) => setColorBlind(e.target.checked)} />
          <span>{ptBR.access.colorBlind}</span>
        </label>
      </header>
      <main>
        {screen === 'home' && (
          <HomePage
            hasSaved={saved !== null}
            colorBlind={colorBlind}
            reducedMotion={reducedMotion}
            onStart={startNew}
            onResume={resume}
          />
        )}
        {screen === 'setup' && (
          <SetupPage
            key={seed}
            seed={seed}
            colorBlind={colorBlind}
            reducedMotion={reducedMotion}
            initialSpeed={speed}
            onReady={() => goToStage(0)}
          />
        )}
        {screen === 'step' && stage && (
          <StepPage
            key={`${seed}-${stageIndex}`}
            stage={stage}
            stageIndex={stageIndex}
            stageCount={stages.length}
            baseState={stageBase}
            initialSpeed={speed}
            colorBlind={colorBlind}
            reducedMotion={reducedMotion}
            onSpeedChange={setSpeed}
            onNextStage={() => (stageIndex + 1 >= stages.length ? finish() : goToStage(stageIndex + 1))}
            onRestart={startNew}
          />
        )}
        {screen === 'finish' && (
          <FinishPage colorBlind={colorBlind} reducedMotion={reducedMotion} onRestart={startNew} />
        )}
      </main>
    </div>
  );
}
