---
name: cashflow-rules
description: CASHFLOW系ボードゲームのルール、計算式、脱出条件、銀行ローン、Market、Baby、Downsized、Fast Trackを実装・監査する時に使う。
---

- ルール計算はsrc/domainに集約
- 脱出条件は不労所得 > 支出
- 同額では脱出不可
- 銀行ローンは$1,000単位、月10%
- 投資物件ローンは返済対象にしない
- Marketで該当資産を売却
- Baby最大3人
- Downsizedは支出1か月分支払い、2回休み、Charity終了
- Fast Trackでは銀行ローン不可
- 版差はconstantsで調整可能にする

