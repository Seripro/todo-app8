# Todo App

React、Hono、MySQLで構成されたシンプルなTodoアプリケーションです。
メールアドレスとパスワードで新規登録・ログインし、自分のTodoの追加、完了状態の切り替え、削除ができます。

## 主な機能

- 名前・メールアドレス・パスワードによる新規登録
- メールアドレス・パスワードによるログインとログアウト
- Cookieによるセッション管理と、未ログイン時のログイン画面へのリダイレクト
- ログイン中のユーザーに紐づくTodoの一覧取得・追加・更新・削除

## 技術スタック

- React 19
- React Router
- Vite
- Hono
- Better Auth
- Drizzle ORM
- MySQL
- Docker / Docker Compose

## 起動方法

プロジェクトのルートディレクトリで実行します。

```bash
docker compose up
```

起動時にAPIコンテナでDrizzleのマイグレーションが生成・適用され、`todos_table` と認証用の `user`、`session`、`account`、`verification` テーブルが作成されます。Docker Composeにはデータベース接続情報と認証用の環境変数が設定されています。

ブラウザで次のURLを開きます。

- フロントエンド: http://localhost:5173
- API: http://localhost:3000
- MySQL: `localhost:3306`

バックグラウンドで起動する場合は、次を実行します。

```bash
docker compose up -d
```

ログを確認する場合は、次を実行します。

```bash
docker compose logs -f
```

## ログインして使う

1. http://localhost:5173 を開きます。未ログインの場合は `/login` に移動します。
2. 初めて使う場合は「新規登録へ」から `/signup` を開き、名前・メールアドレス・パスワードを入力します。登録時のパスワードは8〜128文字です。
3. 登録またはログインに成功すると、Todo画面（`/`）に移動します。
4. Todoの追加、チェックボックスによる完了状態の切り替え、削除ができます。Todoはユーザーごとに管理されます。
5. 「ログアウト」を押すとセッションが終了し、ログイン画面に戻ります。

セッションが無効になりTodo APIから `401` が返った場合も、ログイン画面に移動します。

## 停止方法

コンテナを停止します。

```bash
docker compose down
```

コンテナとMySQLの永続ボリュームを削除して、データを初期化する場合は次を実行します。

```bash
docker compose down -v
```

## API

ベースURLは `http://localhost:3000` です。

### 認証API

認証はBetter Authの `/api/auth/*` で処理します。

| メソッド | パス                      | 説明                                    |
| -------- | ------------------------- | --------------------------------------- |
| `POST`   | `/api/auth/sign-up/email` | 新規登録（`name`、`email`、`password`） |
| `POST`   | `/api/auth/sign-in/email` | ログイン（`email`、`password`）         |
| `GET`    | `/api/auth/get-session`   | 現在のセッションを取得                  |
| `POST`   | `/api/auth/sign-out`      | ログアウト                              |

### Todo API

すべてのTodo APIでログインが必要です。セッションCookieが無効または未送信の場合は、`401` と `{"error":"ログインが必要です"}` が返ります。一覧取得・更新・削除はログイン中のユーザーのTodoを対象とし、追加時のユーザーIDはセッションから設定されます。

| メソッド | パス             | 説明                 |
| -------- | ---------------- | -------------------- |
| `GET`    | `/api/todos`     | Todo一覧を取得       |
| `POST`   | `/api/todos`     | Todoを追加           |
| `PATCH`  | `/api/todos/:id` | Todoの完了状態を更新 |
| `DELETE` | `/api/todos/:id` | Todoを削除           |

### curlでの認証

初回はユーザーを登録し、レスポンスのCookieを保存します。以下のコマンドは同じディレクトリで実行してください。

```bash
curl -X POST http://localhost:3000/api/auth/sign-up/email \
  -H 'Content-Type: application/json' \
  -H 'Origin: http://localhost:5173' \
  -c cookies.txt \
  -d '{"name":"Todo User","email":"todo@example.com","password":"example-password"}'
```

登録済みの場合はログインしてCookieを保存します。

```bash
curl -X POST http://localhost:3000/api/auth/sign-in/email \
  -H 'Content-Type: application/json' \
  -H 'Origin: http://localhost:5173' \
  -c cookies.txt \
  -d '{"email":"todo@example.com","password":"example-password"}'
```

セッションを確認します。`cookies.txt` には認証情報が含まれるため、Gitにコミットしないでください。

```bash
curl http://localhost:3000/api/auth/get-session -b cookies.txt
```

### Todoの一覧取得

```bash
curl http://localhost:3000/api/todos -b cookies.txt
```

### Todoの追加

`title` は空白のみを含む値にはできません。

```bash
curl -X POST http://localhost:3000/api/todos \
  -b cookies.txt \
  -H 'Content-Type: application/json' \
  -d '{"title":"READMEを確認する"}'
```

### 完了状態の更新

以下の `1` は、追加または一覧取得で返された自分のTodoのIDに置き換えてください。

```bash
curl -X PATCH http://localhost:3000/api/todos/1 \
  -b cookies.txt \
  -H 'Content-Type: application/json' \
  -d '{"completed":true}'
```

### Todoの削除

```bash
curl -X DELETE http://localhost:3000/api/todos/1 -b cookies.txt
```

### ログアウト

```bash
curl -X POST http://localhost:3000/api/auth/sign-out \
  -H 'Content-Type: application/json' \
  -H 'Origin: http://localhost:5173' \
  -b cookies.txt -c cookies.txt \
  -d '{}'
```

## ディレクトリ構成

```text
.
├── backend/                 # Hono APIサーバーとDrizzle ORM関連ファイル
│   ├── src/
│   │   ├── auth-schema.ts   # Better Authの認証用テーブル定義
│   │   ├── db/
│   │   │   ├── db.ts        # DB接続
│   │   │   └── schema.ts    # ユーザーに紐づくTodoのスキーマ定義
│   │   ├── lib/auth.ts      # Better Authの設定
│   │   ├── session-middleware.ts # セッション検証とユーザー情報の設定
│   │   └── index.ts         # 認証・Todo APIとCORSの設定
│   └── drizzle.config.ts    # Drizzle Kitの設定
├── frontend/                # React / Viteアプリケーション
│   └── src/
│       ├── App.tsx          # ルーティング
│       ├── Auth.tsx         # 新規登録・ログイン画面と認証ガード
│       ├── Todo.tsx         # Todo画面とログアウト
│       └── api.ts           # Cookieを送信する共通APIクライアント
└── docker-compose.yml
```

## ローカル開発

Docker Composeを使わずに個別起動する場合は、MySQLを用意したうえで、`backend/.env` に次の環境変数を設定します。データベース接続情報はデフォルトのDocker Compose構成に合わせた例です。

```dotenv
DATABASE_URL='mysql://user:password@localhost:3306/mydatabase'
BETTER_AUTH_SECRET='<生成したランダムなシークレット>'
BETTER_AUTH_URL='http://localhost:3000'
```

`BETTER_AUTH_SECRET` には、`openssl rand -base64 32` などで生成した値を設定してください。`.env` はGitの管理対象外です。

バックエンドで依存関係をインストールし、マイグレーションを実行してから起動します。

```bash
cd backend
npm install
npx drizzle-kit generate
npx drizzle-kit migrate
npm run dev
```

別のターミナルでフロントエンドを起動します。

```bash
cd frontend
npm install
npm run dev
```

API接続先は、フロントエンドの `src/api.ts` と `src/Todo.tsx` に定義されています。いずれもCookieを送信するために `credentials: "include"` を指定しています。

ブラウザでは http://localhost:5173 を使用してください。バックエンドのCORS設定（`backend/src/index.ts`）とBetter Authの `trustedOrigins`（`backend/src/lib/auth.ts`）も、このオリジンを許可しています。ホスト名やポートを変更する場合は、API接続先・`BETTER_AUTH_URL`・許可するオリジンを合わせて変更してください。

## Drizzle ORMコマンド

Drizzle Kitの設定ファイルは `backend/drizzle.config.ts`、データモデルは `backend/src/db/schema.ts` と `backend/src/auth-schema.ts` です。`backend` ディレクトリで、`DATABASE_URL` を環境変数または `.env` に設定して次のコマンドを実行します。

```bash
# スキーマ定義からマイグレーションファイルを生成
npx drizzle-kit generate

# 生成済みマイグレーションをデータベースへ適用
npx drizzle-kit migrate
```

スキーマを変更した場合は、`generate` を実行してマイグレーションを生成したあと、`migrate` を実行してデータベースへ適用してください。
