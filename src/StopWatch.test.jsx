import { expect } from "vitest";
import StopWatch from "./StopWatch";
import { render,screen,fireEvent } from "@testing-library/react";

// eslint-disable-next-line no-undef


// eslint-disable-next-line no-undef
test("renders StopWatch component", () => {
  render(<StopWatch />);
  fireEvent.click(screen.getByText('Start'))
   // eslint-disable-next-line no-undef
//    jest.advanceTimersByTime(3000);
//    expect(screen.getByText("3")).toBeInTheDocument()
  expect(screen.getByText("StopWatch")).toBeInTheDocument();
});