# Design

## UI方針

金融メモ・会計メモとして落ち着いて見えることを優先する。派手なゲーム表現や長い説明文は避ける。

## 文言

短い日本語を主に使い、盤面と対応する英語名は小さく併記する。

## 色

- Background: `#F7F8FA`
- Surface: `#FFFFFF`
- Text: `#111827`
- Muted: `#6B7280`
- Border: `#E5E7EB`
- Primary: `#2563EB`
- Positive: `#15803D`
- Negative: `#DC2626`
- Warning: `#B45309`

## 余白とタップ

主要操作は44px以上。入力は16px以上。スマホ幅390pxを基準に確認する。

## iOS注意点

`viewport-fit=cover`とsafe-area insetに対応する。ホーム画面版とSafari版で保存領域が分かれる可能性を設定画面で案内する。

## BottomSheet

ホームから主要操作をBottomSheetで開き、入力、差分確認、確定までを同じ場所で終える。

## 差分表示

投資、売却、支払い、Babyなどはbefore/afterを表示し、現金・不労所得・毎月の手残り・脱出までの変化を確認できるようにする。

