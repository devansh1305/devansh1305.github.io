import { renderToString } from "react-dom/server";
import App from "./App";
import { ThemeProvider } from "./context/ThemeContext";
import * as profileData from "./data/profile";

export function render() {
  return renderToString(
    <ThemeProvider>
      <App />
    </ThemeProvider>,
  );
}

export { profileData };
