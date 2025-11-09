# 🚀 開発環境構築の手順と流れ

## 1.事前準備（最初にやること）

### 1-1.まずは開発に必要なツールをインストールします。

 - [ ] Git をインストール
 - [ ] Node.js（例: v22.6.0）をインストール（node -v で確認）
 - [ ] npm が使えるか確認（npm -v）
 - [ ] Docker Desktop をインストール
 - [ ] Python 3.12 系をインストール（python --version で確認）
 - [ ] VS Code または Cursor を準備

👉 これで開発の基盤が整います。
 

### 1-2.GitHub リポジトリ設定/GitHub に新しいリポジトリを作成する

 ブランチ構成を準備
- [ ] main（リリース用）
- [ ] develop（開発のベース）
- [ ] feature/*（各自の作業用）
.gitignore / .editorconfig / README.md を追加

👉 これでチーム開発がしやすくなります。

 
 ## 2.フロントエンド環境（Next.js + TypeScript + Firebase）

 - [ ] 2-1.Next.js プロジェクト作成
 npx create-next-app@latest frontend --ts --use-npm
cd frontend
 
- [ ] 2-2.Firebase SDK インストール
npm install firebase

- [ ] 2-3.Linter / Formatter 導入
npm install -D eslint prettier eslint-config-prettier eslint-plugin-react

- 2-4.共通設定ファイルを配置
- [ ] .eslintrc.cjs
- [ ].prettierrc.json
- [ ].editorconfig
- [ ].vscode/settings.json

- 2-5.環境変数ファイル作成
- [ ] .env.local（実際の開発用）
- [ ] .env.example（共有用サンプル）

-[ ] 2-6.動作確認
npm run dev





