import axios from "axios";
import { useEffect, useRef, useState } from "react";

const ITEM_HEIGHT = 60;
const CONTAINER_HEIGHT = 500;
const OVERSCAN = 5;

const Photos = () => {
  const [data, setData] = useState([]);
  const [startIndex, setStartIndex] = useState(0);

  const containerRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      const res = await axios.get(
        "https://jsonplaceholder.typicode.com/photos"
      );
      setData(res.data);
    };
    fetchData();
  }, []);

  const onScroll = () => {
    const scrollTop = containerRef.current.scrollTop;
    const newStartIndex = Math.floor(scrollTop / ITEM_HEIGHT);
    setStartIndex(newStartIndex);
  };

  const visibleCount =
    Math.ceil(CONTAINER_HEIGHT / ITEM_HEIGHT) + OVERSCAN;

  const visibleItems = data.slice(
    startIndex,
    startIndex + visibleCount
  );

  return (
    <div>
      <h1>Data</h1>

      <div
        ref={containerRef}
        onScroll={onScroll}
        style={{
          height: CONTAINER_HEIGHT,
          overflowY: "auto",
          position: "relative",
          border: "1px solid #ccc",
        }}
      >
        {/* Fake full height */}
        <div
          style={{
            height: data.length * ITEM_HEIGHT,
            position: "relative",
          }}
        >
          {/* Visible items */}
          <div
            style={{
              position: "absolute",
              top: startIndex * ITEM_HEIGHT,
              width: "100%",
            }}
          >
            {visibleItems.map((item) => (
              <div
                key={item.id}
                style={{
                  height: ITEM_HEIGHT,
                  borderBottom: "1px solid #eee",
                }}
              >
                <h4>{item.title}</h4>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Photos;
