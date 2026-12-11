import React, { Component } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "./context/AppContext";
import App from "./App";
import "./styles/main.css";
class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main style={{ padding: "3rem", fontFamily: "sans-serif" }}>
        <h1>Something interrupted your workspace.</h1>
        <p>Your saved data has not been cleared. Reload the page to retry.</p>
        <button onClick={() => location.reload()}>Reload</button>
      </main>
    ) : (
      this.props.children
    );
  }
}
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Boundary>
      <BrowserRouter>
        <Provider>
          <App />
        </Provider>
      </BrowserRouter>
    </Boundary>
  </React.StrictMode>,
);
