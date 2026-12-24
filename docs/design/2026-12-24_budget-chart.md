# 設計メモ：予算消費の円グラフ

- 作成：[Eng 鉄山] / 2026-12-24
- 対象：会社HPトップの「Claude予算200ドルの消費内訳」

## 方針
- 静的サイト。ビルド不要、依存ライブラリなし。SVGを素のJSで生成。
- データは `site/data/budget.json` を `fetch` で読む（ローカル確認はHTTPサーバー必須）。
- 残額は保存せず計算（`budget_usd - 合計`）。二重管理を避ける。

## データ
```
{ budget_usd, updated, note, members: [ {id, name, role, color, spent_usd, source: "estimate|actual"} ] }
```
更新は `spent_usd` と `updated` を手で書き換えるだけ。

## 描画 `renderBudgetChart(containerEl, data)`
- 4分割：PM / Eng / Design / 残り予算（灰色）。
- 割合の分母は `max(予算, 合計)`。超過時は残り0で「超過」表示。
- 色だけに頼らない：凡例に記号（●■▲）＋名前＋金額＋割合、スライスに頭文字。
- アクセシビリティ：SVGに `role="img"` と `aria-label`（全内訳を文章化）、凡例は表の代わりにリスト。
- 全員0円のときは「残り100%」の円になる（円弧が描けない100%は `<circle>` で特例処理）。
- 注記「概算値です」は `note` を表示。`source` が `actual` の人は「実測」と表示。

## 範囲外
トップページ配置とCSSは花園担当。JSは最小限のクラス名（`.bc-*`）とインラインの最低限スタイルのみ。
