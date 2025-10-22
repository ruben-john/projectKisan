import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const rootEl = document.getElementById("root")!;
// Ensure theme from storage or default to light
const storedTheme = (() => { try { return localStorage.getItem('theme'); } catch { return null; } })();
const useLight = storedTheme ? storedTheme === 'light' : true;
document.documentElement.classList.toggle('light', useLight);
document.documentElement.classList.toggle('dark', !useLight);
createRoot(rootEl).render(<App />);
