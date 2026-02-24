import React, { Component } from "react";

export class Comp extends Component {
  constructor(props) {
    super(props);
    this.state = {
      name: 0,

    };
  }
  componentDidMount() {
    let counter = 1;
    setInterval(() => {
      this.setState({ name: counter });
      counter++;
    }, 1000);
  }
  componentDidUpdate() {}

  handleStart=()=>{

  }
  render() {
    return (
      <div>
        <button>Start</button>
        <h1>{this.state.name}</h1>
      </div>
    );
  }
}
