import React, { useEffect, useRef, useState } from "react";

const StopWatch = React.memo(() => {
  console.log("check");
  const [time, setTime] = useState({
    time: 0,
    running: false,
  });
  let timer = useRef(null);

  useEffect(() => {
    if (time.running) {
      timer.current = setInterval(() => {
        setTime((time) => ({ ...time, time: time.time + 1 }));
      }, 1000);
    } else {
      clearInterval(timer.current);
    }
    return () => {
      clearInterval(timer.current);
    };
  }, [time.running]);

  const handleClicks = (state) => {
    if (state === "start") {
      setTime((state) => ({ ...state, running: true }));
    } else if (state === "reset") {
      setTime((state) => ({ ...state, time: 0, running: false }));
    } else {
      setTime((state) => ({ ...state, running: false }));
    }
  };
  return (
    <div>
      <h1>StopWatch</h1>
      <h1>{time.time}</h1>
      <button
        onClick={() => {
          handleClicks("start");
        }}
        style={{ backgroundColor: time.time % 2 ? "red" : "blue" }}
      >
        Start
      </button>
      <button
        onClick={() => {
          handleClicks("stop");
        }}
      >
        Stop
      </button>
      <button
        onClick={() => {
          handleClicks("reset");
        }}
      >
        Reset
      </button>
    </div>
  );
});

export default StopWatch;
