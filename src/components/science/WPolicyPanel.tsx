import * as React from "react";

import { useContextForceUpdate } from "../ForceUpdateContext";
import { usePerMount } from "../hooks";
import WButton from "../WButton";
import WPanel from "../WPanel";

interface WPolicyButtonProps {
  id: string;
  controller: classes.ui.PolicyBtnController;
}

const WPolicyButton: React.FC<WPolicyButtonProps> = ({ id, controller }) => {
  const forceUpdate = useContextForceUpdate();
  const model = controller.fetchModel({ id });

  return (
    <WButton
      model={model}
      onAction={(event) => {
        controller.buyItem(model, event);
        forceUpdate();
      }}
      tooltip={() => ButtonModernHelper.getTooltipHTML(controller, model)}
    />
  );
};

const WPolicyPanel: React.FC = () => {
  const forceUpdate = useContextForceUpdate();
  const controller = usePerMount(
    () => new classes.ui.PolicyBtnController(game),
  );
  const allPolicies = game.science.policies;

  return (
    <WPanel
      manager={game.science}
      title={$I("policy.panel.label")}
      visible={allPolicies.some((policy) => policy.unlocked)}
    >
      <span
        style={{ display: "inline-block", marginBottom: "10px", width: "50%" }}
      >
        {$I("msg.policy.exclusivity")}
      </span>
      <div style={{ float: "right" }}>
        <span
          style={{
            display: allPolicies.some((policy) => policy.researched)
              ? "block"
              : "none",
          }}
        >
          <input
            id="policyToggleResearched"
            type="checkbox"
            checked={Boolean(game.science.policyToggleResearched)}
            onChange={() => {
              game.science.policyToggleResearched =
                !game.science.policyToggleResearched;
              forceUpdate();
            }}
          />
          <label htmlFor="policyToggleResearched">
            {$I("science.policyToggleResearched.label")}
            <br />
          </label>
        </span>
        <span
          style={{
            display: allPolicies.some((policy) => policy.blocked)
              ? "block"
              : "none",
          }}
        >
          <input
            id="policyToggleBlocked"
            type="checkbox"
            checked={Boolean(game.science.policyToggleBlocked)}
            onChange={() => {
              game.science.policyToggleBlocked =
                !game.science.policyToggleBlocked;
              forceUpdate();
            }}
          />
          <label htmlFor="policyToggleBlocked">
            {$I("science.policyToggleBlocked.label")}
          </label>
        </span>
      </div>
      {allPolicies.map((policy) => (
        <WPolicyButton
          key={policy.name}
          id={policy.name}
          controller={controller}
        />
      ))}
      <div style={{ clear: "both" }} />
    </WPanel>
  );
};

export default WPolicyPanel;
