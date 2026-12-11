# incubateqac

## Project setup
```
npm install
```

### Compiles and hot-reloads for development
```
npm run serve
```

### Compiles and minifies for production
```
npm run build
```

### カレンダーの記事投稿

Pages と通常のローカルプレビューは `public/articles.json` を表示します。
Google ログインと Firestore への投稿・編集・削除の実装は
`src/components/CalendarWithSubmissions.vue` にあります。
開発環境でこの画面を確認する場合は `npm run dev -- --mode submissions` を実行します。
このモードの投稿操作は設定済みの Firebase プロジェクトに接続します。
公開版で再び投稿を受け付ける場合は、Firestore の書き込みルールを確認し、
`vite.config.ts` の `__ENABLE_SUBMISSIONS__` の条件を変更してビルドします。

### Lints and fixes files
```
npm run lint
```

### Customize configuration
See [Configuration Reference](https://cli.vuejs.org/config/).
