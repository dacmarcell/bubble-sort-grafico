import { useEffect, useRef, useState, useCallback } from "react";
import { generateBubbleSortSteps } from "./sortEngine";
import { SortScene } from "./scene3d";

const DEFAULT_ARRAY = [24, 7, 42, 15, 33, 3, 29, 11, 38, 19];

function App() {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const stepsRef = useRef([]);
  const stepIndexRef = useRef(0);
  const timerRef = useRef(null);
  const playingRef = useRef(false);
  const speedRef = useRef(260);

  const [inputValue, setInputValue] = useState(DEFAULT_ARRAY.join(","));
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(260);
  const [status, setStatus] = useState("Pronto.");
  const [stepInfo, setStepInfo] = useState({ current: 0, total: 0 });

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const loadArray = useCallback((values) => {
    clearTimeout(timerRef.current);
    playingRef.current = false;
    setPlaying(false);
    const steps = generateBubbleSortSteps(values);
    stepsRef.current = steps;
    stepIndexRef.current = 0;
    sceneRef.current?.setValues(values);
    setStepInfo({ current: 0, total: Math.max(steps.length - 1, 0) });
    setStatus(`Array carregado com ${values.length} elementos.`);
  }, []);

  useEffect(() => {
    const scene = new SortScene(containerRef.current);
    sceneRef.current = scene;
    loadArray(DEFAULT_ARRAY);
    return () => {
      clearTimeout(timerRef.current);
      scene.dispose();
    };
  }, [loadArray]);

  const tick = useCallback(() => {
    const steps = stepsRef.current;
    const idx = stepIndexRef.current;
    if (idx >= steps.length) {
      playingRef.current = false;
      setPlaying(false);
      return;
    }
    const step = steps[idx];
    sceneRef.current?.applyStep(step);
    stepIndexRef.current = idx + 1;
    setStepInfo({ current: idx + 1, total: Math.max(steps.length - 1, 0) });

    if (step.type === "compare") {
      setStatus(`Comparando posições ${step.i} e ${step.j}...`);
    } else if (step.type === "swap") {
      setStatus(`Trocando posições ${step.i} e ${step.j}!`);
    } else if (step.type === "done") {
      setStatus("Ordenação concluída!");
    }

    if (playingRef.current && idx + 1 < steps.length) {
      timerRef.current = setTimeout(tick, speedRef.current);
    } else {
      playingRef.current = false;
      setPlaying(false);
    }
  }, []);

  const handlePlay = () => {
    if (stepIndexRef.current >= stepsRef.current.length) return;
    playingRef.current = true;
    setPlaying(true);
    tick();
  };

  const handlePause = () => {
    playingRef.current = false;
    setPlaying(false);
    clearTimeout(timerRef.current);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const values = inputValue
      .split(",")
      .map((v) => Number(v.trim()))
      .filter((v) => !Number.isNaN(v));
    if (values.length < 2) {
      setStatus("Digite ao menos 2 números separados por vírgula.");
      return;
    }
    loadArray(values);
  };

  const handleRandom = () => {
    const n = 8 + Math.floor(Math.random() * 8);
    const values = Array.from(
      { length: n },
      () => 1 + Math.floor(Math.random() * 99),
    );
    setInputValue(values.join(","));
    loadArray(values);
  };

  const progress =
    stepInfo.total > 0
      ? Math.round((stepInfo.current / stepInfo.total) * 100)
      : 0;

  return (
    <div className="app-root">
      <div className="scene-container" ref={containerRef} />

      <div className="hud hud-top">
        <h1 className="hud-title">
          BUBBLE<span>SORT</span>
        </h1>
        <p className="hud-subtitle">
          visualização tridimensional em tempo real
        </p>
      </div>

      <form className="hud hud-panel" onSubmit={handleSubmit}>
        <label className="hud-label" htmlFor="array-input">
          Array de entrada
        </label>
        <input
          id="array-input"
          className="hud-input"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ex.: 5,3,8,1,9"
        />
        <div className="hud-row">
          <button type="submit" className="hud-btn hud-btn-ghost">
            Carregar
          </button>
          <button
            type="button"
            className="hud-btn hud-btn-ghost"
            onClick={handleRandom}
          >
            Aleatório
          </button>
        </div>
        <div className="hud-row">
          {playing ? (
            <button
              type="button"
              className="hud-btn hud-btn-primary"
              onClick={handlePause}
            >
              ❚❚ Pausar
            </button>
          ) : (
            <button
              type="button"
              className="hud-btn hud-btn-primary"
              onClick={handlePlay}
            >
              ▶ Ordenar
            </button>
          )}
        </div>
        <div className="hud-row">
          <label className="hud-label hud-label-inline" htmlFor="speed-input">
            Velocidade
          </label>
          <input
            id="speed-input"
            className="hud-slider"
            type="range"
            min="30"
            max="700"
            step="10"
            value={730 - speed}
            onChange={(e) => setSpeed(730 - Number(e.target.value))}
          />
        </div>
      </form>

      <div className="hud hud-status">
        <div className="hud-progress-track">
          <div
            className="hud-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="hud-status-text">{status}</p>
      </div>
    </div>
  );
}

export default App;
