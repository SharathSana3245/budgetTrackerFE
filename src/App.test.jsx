// src/App.test.jsx
import { render, screen } from "@testing-library/react";
import App from "./App";

// eslint-disable-next-line no-undef
test("renders hello text", () => {
  render(<App />);
  // eslint-disable-next-line no-undef
  // eslint-disable-next-line no-undef
   expect(screen.getByText("Sharath")).toBeInTheDocument();
});
