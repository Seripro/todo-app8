import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, Outlet, useNavigate } from "react-router";
import { api, ApiError } from "./api";

export function RequireAuth() {
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let active = true;
    api<{ user: { id: string } } | null>("/auth/get-session")
      .then((session) => {
        if (active) setStatus(session?.user ? "authenticated" : "anonymous");
      })
      .catch((error) => {
        if (active) {
          setStatus(
            error instanceof ApiError && error.status === 401 ? "anonymous" : "error",
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (status === "loading") return <p>認証を確認しています…</p>;
  if (status === "error") {
    return <p role="alert">認証の確認に失敗しました。ページを再読み込みしてください。</p>;
  }
  return status === "authenticated" ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace />
  );
}

export function AuthForm({ signup = false }: { signup?: boolean }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const label = signup ? "新規登録" : "ログイン";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      await api(signup ? "/auth/sign-up/email" : "/auth/sign-in/email", {
        method: "POST",
        body: JSON.stringify(signup ? { name, email, password } : { email, password }),
      });
      navigate("/", { replace: true });
    } catch (error) {
      setError(error instanceof Error ? error.message : `${label}に失敗しました`);
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <h1>{label}</h1>
      <form onSubmit={handleSubmit}>
        {signup && (
          <div>
            <label>
              名前
              <input
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
          </div>
        )}
        <div>
          <label>
            メールアドレス
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
        </div>
        <div>
          <label>
            パスワード
            <input
              type="password"
              autoComplete={signup ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={signup ? 8 : undefined}
              maxLength={128}
              required
            />
          </label>
        </div>
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={pending}>
          {pending ? "送信中…" : label}
        </button>
      </form>
      <Link to={signup ? "/login" : "/signup"}>
        {signup ? "ログインへ" : "新規登録へ"}
      </Link>
    </>
  );
}
