---
title: "eww悲喜こもごも"
date: 2026-12-16
description: "具体的な設定とか使い方とかはAIに聞いてください."
published: true
---

https://github.com/elkowar/eww

## What is eww?

Linuxで使えるウィジットツール. S式な宣言的DSLで設定する.

```lisp
;; 雰囲気だけ. 多分この設定は動かない.
(defpoll time :interval "10s" "date '+%b %d %a %H:%M'")

(defwidget mem []
  (label :text "${round(EWW_RAM.used_mem_perc, 0)}"))
                               ;;メモリのnerd icon👆
(defwindow clock
  :namespace "eww-clock"
  :geometry (geometry :x "0px" :y "0px" :anchor "bottom left")
  (eventbox
    :onhover "eww update ghost=true"
    :onhoverlost "eww update ghost=false"
    (box :class "bar ${ghost ? 'ghost' : ''}" :space-evenly false :spacing 2
      (label :class "clock" :text time)
      (mem))))

```

👆のような設定を用意して, `~/.config/eww/eww.scss`を用意することで👇みたいなウィジットを作成できる. (上記の設定は抜粋なので👇にはならないけれど [my-eww-config](https://github.com/rei78-4e/dotfiles/tree/main/.config/eww))

![デスクトップの左上に置いた現在のniriのws名を表示するewwラベル#upper](./2.png)
![デスクトップの左下に置いたstatus barもどき#upper](./1.png)

## やった事

前提としてwaybarが常にディスプレイの上26pxを占有しているのがもったいないという問題があった. 特にラップトップでの作業が多いため, 縦の長さは貴重.

そこでewwを用いて, そもそもの表示内容を減らすとともに常にトップにオーバーレイすることでwaybarがなくても時間の確認や音量などの最低限の情報は確認できるようになった. 具体的には左上にniriのworkspace名, 左下に日付, メモリ, バッテリー, 音量, WiFiの情報を出すようにした.

また後述する問題を回避するためにカーソルで触れた際には透明になって後ろのウィンドウの内容を見やすいようにした.

## いいところ

(以前使っていた)waybarより自由な設定ができる. たとえば左下だけとかそういうウィジット的な自由度はwaybarにはなかった.

上記のような細かい需要に対応できた.

## 困ったところ

- auto-hideが出来ない
  - 前述のように縦画面を確保するためにewwはオーバーレイとして置いている
  - しかし実質的にウィンドウの上に別のアプリケーション(eww)を重ねているためクリック判定等はewwが吸ってしまう
    - ->そうするとewwが重なった下に押したいボタンがある場合はそれをクリックすることができなくなったしまう.

表示が重なるだけであれば, ewwのウィジットにカーソルが触れた際に透明度を100にすることで, 下のウィンドウのコンテンツも見ることができる. しかしクリックだけは貫通させられないので問題が解決したとは言えない.

ちなみにやろうと思えば完全にクリックなどを無視する設定もある(パッチだったかも). が, それをすると今度はカーソルが触れた(=フォーカス)の判定もできなくなり, 表示が重なった際の問題が再び浮上する.

つまり, 表示が重なって見えない vs. 下のウィンドウのボタンが押せない という2つの問題の解決が排他的になってしまっている.

また, *どこに置いても問題になる*という課題もある. 先ほどの問題を重なるが, 現代のソフトウェアはなんだかんだで四方に必要なボタンが点在している上, どのソフトウェアがどの位置にウィンドウを置くかも私次第で変わってしまう. そのため常にボタンが押せなくても大丈夫な"セーフ領域"が存在しない.

左上に置けばxボタンやFileメニューが, 右上に置けばタブやメニューボタンが, 左下に置けばVimなどのモードが, 右下に置けばVimのステータスが, すべての場所に必要なボタンやUIが散っている.

## まとめというかなんというか

普通にwaybarの方が楽な気がしてきた.

参考: [my-eww-config](https://github.com/rei78-4e/dotfiles/tree/main/.config/eww)
