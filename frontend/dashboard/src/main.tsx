import { createRoot } from "react-dom/client";
import App from "./App";
import { installDemoBackend } from "./lib/demo-backend";
import "./index.css";

// 純前端展示版（VITE_DEMO_MODE=1）：在 React 掛載前接管後端 API
installDemoBackend();

createRoot(document.getElementById("root")!).render(<App />);
