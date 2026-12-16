---
title: "RofiでLinux Desktopを歩く"
date: 2026-12-16
description: ""
published: true
---

## 3行

- 動的に選択肢のある操作はキーバインドだけでは操作しにくい
- Rofiは`-dmenu`というオプションでstdinから選択肢を流し込むことで, shell script上で簡単に動的セレクタを挟める
- scriptを組み合わせていくことで面倒なコマンドをインタラクティブかつ高速に実行できる

## What is Rofi?

https://github.com/davatorium/rofi

RofiはLinuxで使用できるアプリケーションランチャー. v2からwaylandにも対応. `-dmenu`オプションによってアプリケーションだけでなく標準入力からRofiで選択するソースとなるリストを与えることが出来る. #footnote[ちなみに[dmenuというのはstdinを読み込む軽量な動的メニューツールだった](https://wiki.archlinux.org/title/Dmenu)ようで, おそらくそれにあやかったオプション名? なのかもしれない.] また選択された要素を標準出力に出してくれるため, シェルスクリプトなどのCLIパイプライン中に容易にGUIのセレクタを差し込むことができる.

## Linux niriの面倒くささ

デスクトップOSにはユーザーがコントロールする内容が多い, おもにシステムに限っても音量, 再生停止, 音輝, 度声入出力のデバイス, ロック/ログアウト, ネットワーク, Bluetooth, etc などと色々ある. それらは音量や輝度に関してはキーボード(特にf1とか)での制御ができることが多いが, それらはあくまで決まった操作であるためである. 音量はプラスかマイナスか, ミュートかの3つの操作, 輝度は2つ, 再生は再生停止のトグルに前後へのスキップで計3つで足りるため, すべてキーボードによる操作が可能.

しかし接続されていることが常ではないイヤホンなどを動的に選択する必要のある機能に関しては固定数/位置のキーボードでは難しい. そこでそういった動的な選択をサクッとするためのツールとしてRofiを用いる.


## 実例

### まずはシンプルなアプリランチャー

ごくシンプルなアプリケーションランチャー. `rofi -show drun`で起動する. 起動頻度によってソートされていくので使っていくたびに起動しやすくなっていく. ちなみに履歴は`~/.cache/rofi3.druncache `にあり,これをいい感じに編集すればその時点では恣意的なソートが可能.

```sh
:) head ~/.cache/rofi3.druncache
24 emacs.desktop
21 dev.zed.Zed.desktop # Zedは出てこなくいいかな... -> 0 dev.zed.Zed.desktop
21 firefox.desktop
14 discord.desktop
```

![デフォルトのアプリランチャー#upper](./apps.png)

### Clipboard履歴

cliphistを起動しておいて, cliphistのlistから履歴を取得してそれを選択, 選択されたものをosのクリップボードに貼り付けることでcliphistのgui選択が楽に.

![クリップボードの履歴をrofiで選択するスクショ#upper](./clip-hist-rofi.png)

```sh
#!/usr/bin/env bash

set -euo pipefail

selected="$(cliphist list | rofi -dmenu -p ' ')" || exit 0
[[ -n "$selected" ]] || exit 0
printf '%s\n' "$selected" | cliphist decode | wl-copyp
```

### 総合ランチャー

冒頭の再生デバイスなどの切り替えをこれ1つでできるように. 選択肢にない文字列が来た場合は[opencode](https://opencode.ai/)を`~/`でその文字列をプロンプトとして渡して起動することで, 簡易的なsiriのようなものに.


![グローバルランチャーの起動直後のスクショ#upper](./global-launcher.png)

👆起動後にaudioなどを選ぶと👇のような音声出力セレクタが起動する.

![グローバルランチャーから起動した音声出力切替セレクタ(rofi)#upper](./audio-rofi.png)

これのscriptはメニューそれぞれが別のscriptを呼んでいたりするので, 以下のリポジトリをAIにでも読ませることで他でも再現できるはず...

https://github.com/rei78-4e/dotfiles