import { formatSignedMoney } from "../domain/format";
import type { CurrencyCode } from "../domain/types";

type DeltaRow = {
  label: string;
  before: number;
  after: number;
};

type DeltaTableProps = {
  rows: DeltaRow[];
  currency: CurrencyCode;
};

export function DeltaTable({ rows, currency }: DeltaTableProps) {
  const formattedRows = rows.map((row) => {
    const diff = row.after - row.before;
    return {
      ...row,
      beforeText: formatSignedMoney(row.before, currency).replace(/^\+/, ""),
      afterText: formatSignedMoney(row.after, currency).replace(/^\+/, ""),
      diff,
      diffText: formatSignedMoney(diff, currency)
    };
  });

  return (
    <>
      <div className="table-scroll delta-table-view">
        <table className="delta-table">
          <thead>
            <tr>
              <th>項目</th>
              <th>前</th>
              <th>後</th>
              <th>差</th>
            </tr>
          </thead>
          <tbody>
            {formattedRows.map((row) => (
              <tr key={row.label}>
                <td>{row.label}</td>
                <td>{row.beforeText}</td>
                <td>{row.afterText}</td>
                <td className={row.diff >= 0 ? "positive" : "negative"}>{row.diffText}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="delta-card-list" aria-label="変更内容">
        {formattedRows.map((row) => (
          <article className="delta-card" key={row.label}>
            <div className="delta-card__top">
              <strong>{row.label}</strong>
              <span className={row.diff >= 0 ? "positive" : "negative"}>{row.diffText}</span>
            </div>
            <div className="delta-card__values">
              <span>前 {row.beforeText}</span>
              <span>後 {row.afterText}</span>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
