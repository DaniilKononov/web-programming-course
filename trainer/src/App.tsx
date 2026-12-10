import { useState } from "react";
import { ConnectScreen } from "./components/ConnectScreen.js";
import { ModuleList } from "./components/ModuleList.js";
import { AttemptScreen } from "./components/AttemptScreen.js";
import type { AvailableSetsResponse, SetSummary } from "./api/types.js";

type AppState =
  | { screen: "connect" }
  | { screen: "modules"; response: AvailableSetsResponse }
  | { screen: "attempt"; set: SetSummary };

  

export default function App() {
  const [state, setState] = useState<AppState>({ screen: "connect" });

  if (state.screen === "connect") {
    return (
      <ConnectScreen
        onSuccess={(response) => setState({ screen: "modules", response })}
      />
    );
  }

  if (state.screen === "modules") {
    return (
      <ModuleList
        sets={state.response.sets}
        onSelect={(set) => setState({ screen: "attempt", set })}
      />
    );
  }

  return <AttemptScreen set={state.set} />;
}