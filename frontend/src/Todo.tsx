import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { api } from "./api";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
};

const BASE_URL = "http://localhost:3000/api/todos";

function TodoPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [todos, setTodos] = useState<Todo[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      const rawRes = await fetch(BASE_URL, { credentials: "include" });
      if (rawRes.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      const res = await rawRes.json();
      if (res.error) {
        setError(res.error);
      } else {
        setTodos(res);
      }
    };
    fetchData().catch(() => setError("Todoの取得に失敗しました"));
  }, [navigate]);

  const request = async (path: string, options: RequestInit) => {
    try {
      const rawRes = await fetch(`${BASE_URL}${path}`, {
        ...options,
        credentials: "include",
      });
      if (rawRes.status === 401) {
        navigate("/login", { replace: true });
        return { error: "ログインが必要です" };
      }
      return await rawRes.json();
    } catch {
      return { error: "通信に失敗しました" };
    }
  };

  const handleLogout = async () => {
    try {
      await api("/auth/sign-out", { method: "POST", body: "{}" });
      navigate("/login", { replace: true });
    } catch {
      setError("ログアウトに失敗しました");
    }
  };

  const handleAdd = async () => {
    const res = await request("", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title: title }),
    });
    if (res.error) {
      setError(res.error);
      return;
    } else {
      const newTodo: Todo = res;
      const newTodos: Todo[] = [...todos, newTodo];
      setTodos(newTodos);
      setTitle("");
    }
  };

  const handleDelete = async (id: number) => {
    const res = await request(`/${id}`, {
      method: "DELETE",
    });
    if (res.error) {
      setError(res.error);
      return;
    } else {
      const newTodos = todos.filter((todo) => todo.id !== id);
      setTodos(newTodos);
    }
  };

  const handleToggle = async (id: number, completed: boolean) => {
    const res = await request(`/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ completed: !completed }),
    });
    if (res.error) {
      setError(res.error);
    } else {
      const newTodos: Todo[] = todos.map((todo) => ({
        id: todo.id,
        title: todo.title,
        completed: todo.id === id ? !todo.completed : todo.completed,
        createdAt: todo.createdAt,
      }));
      setTodos(newTodos);
    }
  };

  return (
    <>
      <button onClick={handleLogout}>ログアウト</button>
      <div>
        <input
          placeholder="タイトル"
          onChange={(e) => setTitle(e.target.value)}
          value={title}
        />
        <button onClick={handleAdd}>追加</button>
      </div>
      {error ? <p>{error}</p> : null}
      <div>
        {todos.map((todo) => {
          return (
            <div key={todo.id}>
              <p>{todo.title}</p>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => handleToggle(todo.id, todo.completed)}
              />
              <button onClick={() => handleDelete(todo.id)}>削除</button>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default TodoPage;
