import React, { useEffect, useState } from "react";

const Todo = () => {
  // const items=useMemo(async()=>{
  //     const fetch=await fetch('https://jsonplaceholder.typicode.com/todos')
  // },[])
  const [data, setData] = useState([]);

  useEffect(() => {
    (async () => {
      const res = await fetch("https://jsonplaceholder.typicode.com/todos");
      const result=await res.json()
      setData(result);
    })();
  }, []);
  
  return (
    <div>
      {data.map((item) => {
        return <div key={item.id}>{item.title}</div>;
      })}
    </div>
  );
};

export default Todo;
