
import Home from "./pages/Home";
import { Routes, Route } from "react-router-dom";
import Chat from "./pages/Chat";

function App() {

  return (
    <>
    <Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/chat" element={<Chat/>}/>
    </Routes>
    </>
  )
  
}

export default App;
