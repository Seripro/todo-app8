import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { AuthForm, RequireAuth } from "./Auth";
import TodoPage from "./Todo";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<AuthForm key="login" />} />
        <Route path="/signup" element={<AuthForm key="signup" signup />} />
        <Route element={<RequireAuth />}>
          <Route path="/" element={<TodoPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
