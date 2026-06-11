import { useMemo, useState } from "react";
import { DeltaTable } from "../components/DeltaTable";
import { NumberInput } from "../components/NumberInput";
import { StatusBanner } from "../components/StatusBanner";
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
            loanBalance: loanBalance || target.loanBalance || 0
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
    return <StatusBanner kind="warning">売れる資産がまだありません。</StatusBanner>;
  }

  return (
    <div className="stack">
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
          <NumberInput label="ローン残り" value={loanBalance || target.loanBalance || 0} onChange={setLoanBalance} />
        </div>
      ) : (
        <div className="form-grid">
          <NumberInput label="売却単価" value={salePrice} onChange={setSalePrice} />
          <NumberInput label="売却数" value={shares || target.shares} onChange={setShares} max={target.shares} />
        </div>
      )}

      <DeltaTable
        currency={state.currencySymbol}
        rows={[
          { label: "現金", before: state.cash, after: preview.cash },
          { label: "不労所得", before: totalPassiveIncome(state), after: totalPassiveIncome(preview) },
          { label: "毎月の手残り", before: monthlyCashFlow(state), after: monthlyCashFlow(preview) },
          { label: "脱出まで", before: escapeRemaining(state), after: escapeRemaining(preview) }
        ]}
      />
      {escapeRemaining(preview) > escapeRemaining(state) ? (
        <StatusBanner kind="warning">現金は増えますが、脱出は遠のく場合があります。</StatusBanner>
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
                loanBalance: loanBalance || target.loanBalance || 0
              });
            } else {
              onCommit({
                type: "SELL_PAPER_ASSET",
                assetId: target.id,
                salePricePerShare: salePrice,
                shares: Math.min(shares || target.shares, target.shares)
              });
            }
            onClose();
          }}
        >
          売却を記録
        </button>
      </div>
    </div>
  );
}
