import { useState } from "react";

function App() {
  const [username, setUsername] = useState("");
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [history, setHistory] = useState([]);

  const createUser = async () => {
    const res = await fetch("http://localhost:8000/create_user", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ username }),
    });
    const data = await res.json();
    alert(data.message);
  };

  const sendPrompt = async () => {
    const res = await fetch("http://localhost:8000/brainmesh", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ username, prompt, task_type: "answer" }),
    });
    const data = await res.json();
    setResponse(data.output);
    setHistory(data.history);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>BrainMesh.ai</h1>
      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <button onClick={createUser}>Create User</button>

      <textarea
        placeholder="Type your prompt here..."
        style={{ width: "100%", height: "100px", marginTop: "10px" }}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />
      <button onClick={sendPrompt}>Send</button>

      <h3>Response:</h3>
      <p>{response}</p>

      <h3>History:</h3>
      <ul>
        {history.map((item, index) => (
          <li key={index}><b>Prompt:</b> {item.prompt} <br/> <b>Output:</b> {item.output}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;
