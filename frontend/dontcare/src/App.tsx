import { useState, useCallback } from 'react';
import '@/App.css';
import reactLogo from '@/assets/react.svg';
import viteLogo from '/vite.svg';

function App() {
  const [count, setCount] = useState(0);

  const incrementCount = useCallback(() => setCount((count) => count + 1), []);

  return (
    <>
      <div className="flex items-center justify-center gap-4">
        <a href="https://vite.dev" target="_blank" rel="noreferrer">
          <img
            src={viteLogo}
            className="h-24 w-24 transition-transform hover:scale-110"
            alt="Vite logo"
          />
        </a>
        <a href="https://react.dev" target="_blank" rel="noreferrer">
          <img src={reactLogo} className="h-24 w-24 animate-spin" alt="React logo" />
        </a>
      </div>
      <h1 className="mt-6 text-4xl font-bold">Vite + React</h1>
      <div className="mt-4 rounded-lg bg-gray-800 p-4">
        <button onClick={incrementCount}>count is {count}</button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">Click on the Vite and React logos to learn more</p>
    </>
  );
}

export default App;
