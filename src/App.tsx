import { useEffect, useMemo, useRef, useState } from "react";
import { ActionCard } from "./components/ActionCard";
import { AppShell, type ScreenName } from "./components/AppShell";
import { BottomSheet } from "./components/BottomSheet";
import { Icon } from "./components/Icon";
import { StatusBanner } from "./components/StatusBanner";
import { APP_NAME } from "./domain/constants";
import { downloadJson, exportEvents, parseImportJson } from "./domain/exportImport";
import { formatMoney } from "./domain/format";
import { sampleEvents } from "./domain/fixtures";
import { removeEvent, replayEvents, undoLastEvent } from "./domain/reducer";
import { createId, nowIso } from "./domain/rules";
import {
  bankLoanPayment,
  cashFlowAssets,
  childExpenses,
  escapeRemaining,
  investmentLoanBalances,
  monthlyCashFlow,
  paperAssets,
  totalExpenses,
  totalIncome,
  totalPassiveIncome
} from "./domain/selectors";
import { clearStoredData, loadStoredData, saveStoredData } from "./domain/storage";
import type { GameEvent, GameEventInput } from "./domain/types";
import { BabyFlow } from "./flows/BabyFlow";
import { BankLoanFlow } from "./flows/BankLoanFlow";
import { CharityFlow } from "./flows/CharityFlow";
import { DoodadsFlow } from "./flows/DoodadsFlow";
import { DownsizedFlow } from "./flows/DownsizedFlow";
import { FastTrackFlow } from "./flows/FastTrackFlow";
import { ManualAdjustFlow } from "./flows/ManualAdjustFlow";
import { MarketFlow } from "./flows/MarketFlow";
import { OpportunityFlow } from "./flows/OpportunityFlow";
import { PaycheckFlow } from "./flows/PaycheckFlow";
import { AssetsScreen } from "./screens/AssetsScreen";
import { FastTrackScreen } from "./screens/FastTrackScreen";
import { HistoryScreen } from "./screens/HistoryScreen";
import { HomeScreen, type FlowName } from "./screens/HomeScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { SetupScreen } from "./screens/SetupScreen";
import { flowCopy } from "./ui/copy";

function readInitialEvents(): { events: GameEvent[]; error: string | null; hasStoredData: boolean } {
  try {
    const stored = loadStoredData();
    return { events: stored?.events || [], error: null, hasStoredData: Boolean(stored) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "保存データを読み込めませんでした。";
    return { events: [], error: message, hasStoredData: true };
  }
}

const initial = readInitialEvents();

export default function App() {
  const [events, setEvents] = useState<GameEvent[]>(initial.events);
  const [screen, setScreen] = useState<ScreenName>("home");
  const [activeFlow, setActiveFlow] = useState<FlowName | null>(null);
  const [message, setMessage] = useState<string | null>(initial.error);
  const [hasStoredData, setHasStoredData] = useState(initial.hasStoredData);
  const [skipInitialSave, setSkipInitialSave] = useState(Boolean(initial.error));
  const importInputRef = useRef<HTMLInputElement>(null);

  const state = useMemo(() => replayEvents(events), [events]);
  const hasGame = events.some((event) => event.type === "INIT_GAME");

  useEffect(() => {
    if (skipInitialSave) {
      setSkipInitialSave(false);
      return;
    }
    try {
      if (events.length > 0) {
        saveStoredData(events);
        setHasStoredData(true);
      } else {
        clearStoredData();
        setHasStoredData(false);
      }
    } catch {
      setMessage("自動保存に失敗しました。必要に応じてJSONを書き出してください。");
    }
  }, [events]);

  function commit(input: GameEventInput): void {
    const event = { ...input, id: createId("event"), createdAt: nowIso() } as GameEvent;
    setEvents((current) => [...current, event]);
    setMessage(null);
    if (input.type === "ENTER_FAST_TRACK") setScreen("home");
  }

  function undo(): void {
    if (events.length <= 1) return;
    setEvents((current) => undoLastEvent(current));
  }

  function deleteEvent(eventId: string): void {
    if (!window.confirm("この操作を履歴から削除します。現在の状態も再計算されます。")) return;
    setEvents((current) => removeEvent(current, eventId));
  }

  function resetAll(): void {
    if (!window.confirm("保存データと履歴をすべて削除します。この操作は元に戻せません。")) return;
    setEvents([]);
    setActiveFlow(null);
    setScreen("home");
  }

  function exportData(): void {
    const date = new Date().toISOString().slice(0, 10);
    downloadJson(`cf-memo-${date}.json`, exportEvents(events));
  }

  function importClick(): void {
    importInputRef.current?.click();
  }

  async function importFile(file: File | undefined): Promise<void> {
    if (!file) return;
    if (events.length > 0 && !window.confirm("現在の履歴を、読み込むデータで置き換えます。先に書き出しておくと安心です。")) {
      if (importInputRef.current) importInputRef.current.value = "";
      return;
    }
    try {
      const imported = parseImportJson(await file.text());
      setEvents(imported.events);
      setMessage("データを読み込みました。");
      setActiveFlow(null);
      setScreen("home");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "読み込みに失敗しました。");
    } finally {
      if (importInputRef.current) importInputRef.current.value = "";
    }
  }

  function loadStored(): void {
    try {
      const stored = loadStoredData();
      if (stored) {
        setEvents(stored.events);
        setMessage("保存データを読み込みました。");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "保存データを読み込めませんでした。");
    }
  }

  if (!hasGame) {
    return (
      <>
        <SetupScreen
          hasStoredData={hasStoredData}
          message={message}
          onLoadStored={loadStored}
          onSample={() => setEvents(sampleEvents)}
          onStart={commit}
        />
        <HiddenImportInput inputRef={importInputRef} onFile={importFile} />
      </>
    );
  }

  return (
    <>
      <AppShell
        title={APP_NAME}
        subtitle={state.profession || state.playerName}
        screen={screen}
        phase={state.phase}
        canUndo={events.length > 1}
        onUndo={undo}
        onNavigate={setScreen}
      >
        {message ? <StatusBanner kind="warning">{message}</StatusBanner> : null}
        {screen === "home" && state.phase === "fastTrack" ? (
          <FastTrackScreen state={state} onOpenFlow={setActiveFlow} />
        ) : null}
        {screen === "home" && state.phase !== "fastTrack" ? (
          <HomeScreen
            state={state}
            events={events}
            onOpenFlow={setActiveFlow}
            onCommit={commit}
            onNavigateHistory={() => setScreen("history")}
          />
        ) : null}
        {screen === "assets" ? <AssetsScreen state={state} /> : null}
        {screen === "history" ? (
          <HistoryScreen
            events={events}
            onUndo={undo}
            onDelete={deleteEvent}
            onExport={exportData}
            onImportClick={importClick}
            onReset={resetAll}
          />
        ) : null}
        {screen === "settings" ? (
          <SettingsScreen
            state={state}
            onCommit={commit}
            onExport={exportData}
            onImportClick={importClick}
            onReset={resetAll}
          />
        ) : null}
      </AppShell>

      {activeFlow ? (
        <BottomSheet title={flowTitle(activeFlow)} icon={flowIcon(activeFlow)} onClose={() => setActiveFlow(null)}>
          {renderFlow(activeFlow, state, commit, () => setActiveFlow(null), {
            setActiveFlow,
            setScreen,
            exportData,
            importClick,
            resetAll
          })}
        </BottomSheet>
      ) : null}

      <HiddenImportInput inputRef={importInputRef} onFile={importFile} />
    </>
  );
}

type FlowContext = {
  setActiveFlow: (flow: FlowName | null) => void;
  setScreen: (screen: ScreenName) => void;
  exportData: () => void;
  importClick: () => void;
  resetAll: () => void;
};

function renderFlow(
  flow: FlowName,
  state: ReturnType<typeof replayEvents>,
  onCommit: (event: GameEventInput) => void,
  onClose: () => void,
  context: FlowContext
) {
  const props = { state, onCommit, onClose };
  switch (flow) {
    case "paycheck":
      return <PaycheckFlow {...props} />;
    case "opportunity":
      return <OpportunityFlow {...props} />;
    case "market":
      return <MarketFlow {...props} />;
    case "doodads":
      return <DoodadsFlow {...props} />;
    case "bankLoan":
      return <BankLoanFlow {...props} />;
    case "baby":
      return <BabyFlow {...props} />;
    case "downsized":
      return <DownsizedFlow {...props} />;
    case "charity":
      return <CharityFlow {...props} />;
    case "manual":
      return <ManualAdjustFlow {...props} />;
    case "summary":
      return <SummaryPanel state={state} />;
    case "fastTrack":
      return <FastTrackFlow {...props} />;
    case "more":
      return <MorePanel context={context} />;
  }
}

function flowTitle(flow: FlowName): string {
  return flowCopy[flow].sheetTitle;
}

function flowIcon(flow: FlowName) {
  return flowCopy[flow].icon;
}

function MorePanel({ context }: { context: FlowContext }) {
  const open = (flow: FlowName) => context.setActiveFlow(flow);
  const go = (screen: ScreenName) => {
    context.setActiveFlow(null);
    context.setScreen(screen);
  };

  return (
    <div className="stack">
      <div className="button-grid">
        {(["bankLoan", "baby", "downsized", "charity", "manual", "summary"] as const).map((flow) => (
          <ActionCard
            key={flow}
            title={flowCopy[flow].title}
            subtitle={flowCopy[flow].subtitle}
            icon={flowCopy[flow].icon}
            onClick={() => open(flow)}
          />
        ))}
      </div>
      <div className="button-grid">
        <button className="btn" type="button" onClick={() => go("history")}>
          <Icon name="history" />
          <span>履歴</span>
        </button>
        <button className="btn" type="button" onClick={() => go("settings")}>
          <Icon name="settings" />
          <span>設定</span>
        </button>
        <button className="btn" type="button" onClick={context.exportData}>
          <Icon name="download" />
          <span>書き出す</span>
        </button>
        <button className="btn" type="button" onClick={context.importClick}>
          <Icon name="upload" />
          <span>読み込む</span>
        </button>
      </div>
      <button className="btn btn--danger btn--wide" type="button" onClick={context.resetAll}>
        <Icon name="trash" />
        <span>すべて削除して新しいゲーム</span>
      </button>
    </div>
  );
}

function SummaryPanel({ state }: { state: ReturnType<typeof replayEvents> }) {
  const cfAssets = cashFlowAssets(state);
  const papers = paperAssets(state);

  return (
    <div className="stack">
      <table className="summary-table">
        <tbody>
          <tr><td>給料</td><td>{formatMoney(state.salary, state.currencySymbol)}</td></tr>
          <tr><td>毎月入るお金</td><td>{formatMoney(totalPassiveIncome(state), state.currencySymbol)}</td></tr>
          <tr><td>合計収入</td><td>{formatMoney(totalIncome(state), state.currencySymbol)}</td></tr>
          <tr><td>基本支出</td><td>{formatMoney(state.baseExpenses, state.currencySymbol)}</td></tr>
          <tr><td>子ども支出</td><td>{formatMoney(childExpenses(state), state.currencySymbol)}</td></tr>
          <tr><td>ローン支払い</td><td>{formatMoney(bankLoanPayment(state), state.currencySymbol)}</td></tr>
          <tr><td>合計支出</td><td>{formatMoney(totalExpenses(state), state.currencySymbol)}</td></tr>
          <tr><td>毎月の手残り</td><td>{formatMoney(monthlyCashFlow(state), state.currencySymbol)}</td></tr>
          <tr><td>脱出まであと</td><td>{formatMoney(escapeRemaining(state), state.currencySymbol)}</td></tr>
          <tr><td>現金</td><td>{formatMoney(state.cash, state.currencySymbol)}</td></tr>
          <tr><td>不動産・ビジネス</td><td>{cfAssets.length}</td></tr>
          <tr><td>株・投資信託</td><td>{papers.length}</td></tr>
          <tr><td>銀行ローン</td><td>{formatMoney(state.bankLoan, state.currencySymbol)}</td></tr>
          <tr><td>投資ローン残り</td><td>{formatMoney(investmentLoanBalances(state), state.currencySymbol)}</td></tr>
        </tbody>
      </table>
    </div>
  );
}

function HiddenImportInput({
  inputRef,
  onFile
}: {
  inputRef: React.RefObject<HTMLInputElement | null>;
  onFile: (file: File | undefined) => Promise<void>;
}) {
  return (
    <input
      ref={inputRef}
      type="file"
      accept="application/json,.json"
      style={{ display: "none" }}
      onChange={(event) => void onFile(event.target.files?.[0])}
    />
  );
}
