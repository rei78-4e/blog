## れい Blog

`https://rei78.cc/blog/` で公開する Astro application です。monorepo root からは `npm run dev:blog` / `npm run build:blog`、この directory からは従来どおり `npm run dev` / `npm run build` を実行できます。root の `npm run dev` は blog と me の開発サーバーを同時に起動し、`npm run build` は両方をビルドします。

production build は monorepo root の `dist/blog/` に生成され、Cloudflare Pages 用の `_headers` と `_redirects` は `dist/` 直下へ配置されます。

Astro, Cloudflare Pages.

## ビルド機能・記法

markdownパイプラインは`src/markdown-pipeline.js`に集約されていて、サイト本体のレンダリングとsearch index生成で共有される。

### Typst風記法(remark-typst)

`*strong*` / `_emphasis_` / `#footnote[内容]` / 行頭`=`見出し(`=`がh2) / `#quote(...)[引用文]`。詳細は[writeing_rule.md](./writeing_rule.md)を参照。

出典付き引用は`#quote(attribution: "Markdown - Wikipedia", url: "https://ja.wikipedia.org/wiki/Markdown")[引用文]`のように書くと`<figure><blockquote cite="..."> + <figcaption><cite>`になる(引数は両方任意)。

### ディレクティブ(remark-directive)

| 記法                  | 出力                                                 |
| --------------------- | ---------------------------------------------------- |
| `:::message`          | 黄色の注意ボックス                                   |
| `:::alert`            | 赤色の警告ボックス                                   |
| `:::details[ラベル]`  | 折りたたみ(`<details>`/`<summary>`)                  |
| `:::image-row`        | 画像の横並び(既存記事との互換用・新規記事では使わない) |
| `:::pros` / `:::cons` | `+` / `−` 付きリスト                                 |
| その他任意の名前      | その名前がclassになった`<div>`(インラインは`<span>`) |

`:::image-row`内の画像は1枚なら原寸(コンテナ幅まで)、2枚なら半分ずつ、3枚以上は高さを揃えて横スクロール。既存記事との互換用として残しているだけなので、新規記事では使わない。

### pros / consリスト

- `- :+ 項目` / `- :- 項目` → 通常リスト内に`+` / `−`項目を混在できる
- `+ 項目`で始まる箇条書きはリスト全体がprosになる

### コードブロックタイトル(remark-code-title)

言語名の後に`:`を付けてタイトルを書くとコードブロック上部に表示される。

````markdown
```rust: main.rs
fn main() {}
```
````

各コードブロックにはクライアントサイドでCopyボタンが付く。

### 画像(altサフィックス)

altテキストに`#xxx`を含めるとサイズ・挙動を制御できる。

| サフィックス   | 効果                                       |
| -------------- | ------------------------------------------ |
| `#auto`        | 原寸(width: auto)                          |
| `#small`       | 200px                                      |
| `#medium`      | 48%                                        |
| `#middle`      | 50%                                        |
| `#upper`       | 80%                                        |
| `#no-lightbox` | クリック拡大(ライトボックス)の対象外にする |
| `#no-deco`     | リンク画像の下線・外部リンクアイコンを消す |
| `#download`    | リンクにダウンロードアイコンを付ける       |

記事内の画像はクリックでライトボックス表示(`h`/`l`・矢印キーで前後、`Esc`で閉じる)。

### その他

- 記事中の行に裸のツイートURL(`https://x.com/.../status/...`)を置くと、ビルド時に取得・キャッシュした静的な埋め込みに変換
  - キャッシュは`src/data/x-embeds.json`。投稿を再取得するときは該当URLの項目を削除する
- 外部リンクは自動で`target="_blank"` + 外部リンク装飾
- 脚注の戻りリンク`↩`はSVGアイコンに置換(iOSの絵文字化対策)
- 各記事はraw Markdown表示エンドポイントあり: `/md/<slug>`、`/md/<slug>.md`
- 記事検索は`/search/`へ集約。top pageのformから検索できる
- OG画像はsatoriでビルド時に自動生成(`/og/<slug>.png`)

### 記事の作成

```sh
./new  # src/content/<timestamp>.md を title 空・published: false で生成
```

本文を書いたあと、`./name`でメタデータを対話入力し、スラッグを生成してリネームする。

```sh
./name  # 最新のタイムスタンプ記事を対象にする
./name src/content/2026-11-25_143012.md  # パスを指定する場合
```

`./name`はタイトル・説明・公開状態を尋ね、タイトル・説明・本文からGeminiでスラッグを生成し、ファイル（ディレクトリ記事ならディレクトリごと）をリネームする。プロンプトはstderrに、生成後のパスのみをstdoutに出力するため、次のようにエディタで開ける。

```sh
nvim "$(./name)"
```

frontmatterスキーマ(`src/content.config.ts`): `title`, `date`, `published`(必須) / `latest_edit_at`, `description`(任意)。


### push前のまとめ準備

```sh
npm run prepare:git
```

タグの正規化・重複除去・辞書順ソート、`src/content`配下の画像圧縮、ソース／設定ファイルのPrettier整形、production buildを順に実行する。Gitコマンド（add・commit・pushを含む）は一切実行しないため、このコマンドの後に内容を確認してからGit操作へ進める。画像は元より小さくなる場合だけ上書きし、バックアップファイルは作成しない。まず変更内容だけ確認する場合は`npm run prepare:git -- --check`、buildを省く場合は`--skip-build`を付ける。旧名の`npm run prepare:push`も互換用エイリアスとして利用できる。

## 相互リンク

募集中です。以下に例。200x40px

[![pre](./links_preview.webp)](https://rei78.cc/blog/me/#links)
