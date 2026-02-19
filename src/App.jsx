import { ThemeProvider } from "./context/ThemeContext.jsx";
import Pomo from "./Pomo.jsx";
import { migrateStorage } from "./utils/storage.js";

migrateStorage();

export default function App() {
  return (
    <ThemeProvider>
      <Pomo />
    </ThemeProvider>
  );
}
