import { useEffect, useMemo, useState } from "react";
import { DeltaTable } from "../components/DeltaTable";
import { NumberInput } from "../components/NumberInput";
import { StatusBanner } from "../components/StatusBanner";
import { formatMoney, formatSignedMoney } from "../domain/format";
import { applyEvent } from "../domain/reducer";
import { cashFlowAssets, escapeRemaining, monthlyCashFlow, paperAssets, totalPassiveIncome } from "../domain/selectors";
import type { GameEvent } from "../domain/types";
import type { FlowProps } from "./types";

export function MarketFlow({ state, onCommit, onClose }: FlowProps) {
  const assets = [...cashFlowAssets(state), ...paperAssets(state)];
  const [assetId, setAssetId] = useState(assets[0]?.id || "");
  const target = assets.find((asset) => asset.id === assetId);
  const [salePrice, setSalePrice] = useState(0);
  const [loanBalance, setLoanBalance] = useState(0);
  const [shares, setShares] = useState(0);
  const [memo, setMemo] = useState("");

  useEffect(() => {
    if (!target) return;
    if (target.type === "cashflow") {
      setLoanBalance(target.loanBalance || 0);
      setShares(0);
    } else {
      setShares(target.shares);
      setLoanBalance(0);
    }
    setSalePrice(0);
    setMemo("");
  }, [target?.id]);

  const preview = useMemo(() => {
    if (!target) return state;
    const event: GameEvent =
      target.type === "cashflow"
        ? {
            id: "preview",
            createdAt: new Date().toISOString(),
            type: "SELL_CF_ASSET",
            assetId: target.id,
            salePrice,
            loanBalance
          }
        : {
            id: "preview",
            createdAt: new Date().toISOString(),
            type: "SELL_PAPER_ASSET",
            assetId: target.id,
            salePricePerShare: salePrice,
            shares: shares || target.shares
          };
    return applyEvent(state, event);
  }, [loanBalance, salePrice, shares, state, target]);

  if (!target) {
    return (
      <div className="stack">
        <StatusBanner kind="warning">保有資産がまだありません。</StatusBanner>
        <p className="muted">Marketカードが出た時に使います。アプリは売却可否を判定しません。</p>
      </div>
    );
  }

  const selectedShares = target.type === "paper" ? Math.min(shares || target.shares, target.shares) : 0;
  const cashflowSettlement = target.type === "cashflow" ? salePrice - loanBalance : 0;
  const paperProceeds = target.type === "paper" ? salePrice * selectedShares : 0;
  const soldRatio = target.type === "paper" && target.shares > 0 ? selectedShares / target.shares : 0;
  const dividendLost = target.type === "paper" ? Math.round(target.monthlyDividend * soldRatio) : 0;

  return (
    <div className="stack">
      <StatusBanner kind="warning">
        <strong>Marketカードを見て、売る資産を選んでください。</strong>
        <p>売れるかどうかはMarketカードを確認してください。</p>
      </StatusBanner>

      <section className="card stack">
        <h3 className="section-title">保有資産一覧</h3>
        <div className="asset-list">
          {assets.map((asset) => (
            <button
              className={`asset-choice ${asset.id === assetId ? "is-selected" : ""}`}
              type="button"
              key={asset.id}
              onClick={() => setAssetId(asset.id)}
            >
              <strong>{asset.type === "cashflow" ? asset.name : `${asset.symbol} ${asset.shares}株`}</strong>
              <span>
                {asset.type === "cashflow"
                  ? `毎月 ${formatSignedMoney(asset.monthlyCashFlow, state.currencySymbol)} / ローン残り ${formatMoney(asset.loanBalance || 0, state.currencySymbol)}`
                  : `配当 ${formatMoney(asset.monthlyDividend, state.currencySymbol)} / 保有 ${asset.shares}株`}
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="field">
        <label>
          売るもの
          <select value={assetId} onChange={(event) => setAssetId(event.target.value)}>
            {assets.map((asset) => (
              <option value={asset.id} key={asset.id}>
                {asset.type === "cashflow" ? asset.name : `${asset.symbol} ${asset.shares}株`}
              </option>
            ))}
          </select>
        </label>
      </div>

      {target.type === "cashflow" ? (
        <div className="form-grid">
          <NumberInput label="売却価格" value={salePrice} onChange={setSalePrice} />
          <NumberInput label="ローン残り" value={loanBalance} onChange={setLoanBalance} />
        </div>
      ) : (
        <div className="form-grid">
          <NumberInput label="売却単価" value={salePrice} onChange={setSalePrice} />
          <NumberInput label="売却数" value={shares || target.shares} onChange={setShares} max={target.shares} />
        </div>
      )}
      <div className="field">
        <label>
          メモ 任意
          <input value={memo} onChange={(event) => setMemo(event.target.value)} />
        </label>
      </div>

      <section className="card stack">
        <h3 className="section-title">売却後の変化</h3>
        <ScenarioFacts
          rows={
            target.type === "cashflow"
              ? [
                  ["手取り", formatMoney(cashflowSettlement, state.currencySymbol)],
                  ["失う毎月収入", formatMoney(target.monthlyCashFlow, state.currencySymbol)]
                ]
              : [
                  ["受取額", formatMoney(paperProceeds, state.currencySymbol)],
                  ["売却数", `${selectedShares}株`],
                  ["減る配当", formatMoney(dividendLost, state.currencySymbol)]
                ]
          }
        />
      </section>
      <DeltaTable
        currency={state.currencySymbol}
        rows={[
          { label: "現金", before: state.cash, after: preview.cash },
          ...(target.type === "paper" ? [{ label: "保有数", before: target.shares, after: target.shares - selectedShares }] : []),
          { label: "不労所得", before: totalPassiveIncome(state), after: totalPassiveIncome(preview) },
          { label: "毎月の手残り", before: monthlyCashFlow(state), after: monthlyCashFlow(preview) },
          { label: "脱出まで", before: escapeRemaining(state), after: escapeRemaining(preview) }
        ]}
      />
      {escapeRemaining(preview) > escapeRemaining(state) ? (
        <StatusBanner kind="warning">
          <p>現金は増えます。</p>
          <p>毎月の手残りは減る場合があります。</p>
        </StatusBanner>
      ) : null}
      <div className="sheet-actions">
        <button className="btn" type="button" onClick={onClose}>
          やめる
        </button>
        <button
          className="btn btn--primary"
          type="button"
          disabled={salePrice <= 0}
          onClick={() => {
            if (target.type === "cashflow") {
              onCommit({
                type: "SELL_CF_ASSET",
                assetId: target.id,
                salePrice,
                loanBalance,
                memo: memo.trim() || undefined
              });
            } else {
              onCommit({
                type: "SELL_PAPER_ASSET",
                assetId: target.id,
                salePricePerShare: salePrice,
                shares: Math.min(shares || target.shares, target.shares),
                memo: memo.trim() || undefined
              });
            }
            onClose();
          }}
        >
          この資産を売る
        </button>
      </div>
    </div>
  );
}

function ScenarioFacts({ rows }: { rows: Array<[string, string]> }) {
  return (
    <dl className="fact-list">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
