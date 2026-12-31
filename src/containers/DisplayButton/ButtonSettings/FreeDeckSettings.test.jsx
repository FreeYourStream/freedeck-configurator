import React from "react";
import ReactDOM from "react-dom";
import { act, Simulate } from "react-dom/test-utils";
import { expect, it, vi } from "vitest";

import { EAction, FDSettings } from "../../../definitions/modes";
import { ActionPreview } from "../../../lib/components/ActionPreview";
import { createButtonBody } from "../../../lib/configFile/createBody";
import { ROW_SIZE } from "../../../lib/configFile/consts";
import { ButtonValuesSchema } from "../../../schemas/button";
import { AppStateContext } from "../../../states/appState";
import { FreeDeckSettings } from "./FreeDeckSettings";

vi.mock("../../../states/appState", () => {
  const React = require("react");
  return { AppStateContext: React.createContext({ ctrlDown: false }) };
});

vi.mock("../../../states/configState", () => {
  const React = require("react");
  return {
    ConfigStateContext: React.createContext({ pages: { byId: {} } }),
  };
});

const buttonValues = (setting, value = 128) => ({
  [EAction.changePage]: "",
  [EAction.hotkeys]: [],
  [EAction.settings]: { setting, value },
  [EAction.special_keys]: 0,
  [EAction.text]: "",
});

it("selects each brightness command independently and edits the set value", () => {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const onChange = vi.fn();
  const Editor = () => {
    const [values, setValues] = React.useState(
      buttonValues(FDSettings.absolute_brightness)
    );
    return (
      <FreeDeckSettings
        values={values}
        setValues={(next) => {
          onChange(next);
          setValues(next);
        }}
      />
    );
  };

  act(() => {
    ReactDOM.render(<Editor />, container);
  });
  const select = container.querySelector("button");
  let selectedLabel = "Set Brightness";
  for (const [setting, label] of [
    [FDSettings.decrease_brightness, "Decrease Brightness"],
    [FDSettings.increase_brightness, "Increase Brightness"],
    [FDSettings.absolute_brightness, "Set Brightness"],
  ]) {
    act(() => Simulate.click(select));
    const options = Array.from(container.querySelectorAll('[role="option"]'));
    expect(options.map((option) => option.textContent)).toEqual([
      "Decrease Brightness",
      "Increase Brightness",
      "Set Brightness",
    ]);
    const selected = options.filter(
      (option) => option.getAttribute("aria-selected") === "true"
    );
    expect(selected).toHaveLength(1);
    expect(selected[0].textContent).toBe(selectedLabel);
    act(() =>
      Simulate.click(options.find((option) => option.textContent === label))
    );
    expect(onChange).toHaveBeenLastCalledWith(buttonValues(setting));
    expect(select.textContent).toBe(label);
    selectedLabel = label;
    expect(container.querySelector('input[type="range"]') !== null).toBe(
      setting === FDSettings.absolute_brightness
    );
  }

  const slider = container.querySelector('input[type="range"]');
  act(() => {
    slider.value = "200";
    Simulate.change(slider);
  });
  expect(onChange).toHaveBeenLastCalledWith(
    buttonValues(FDSettings.absolute_brightness, 200)
  );
  act(() => {
    ReactDOM.unmountComponentAtNode(container);
  });
  container.remove();
});

it("shows the selected brightness commands in the action preview", () => {
  const action = (setting) => ({
    mode: EAction.settings,
    values: buttonValues(setting, 200),
    leavePage: { enabled: false },
  });
  const page = {
    displayButtons: [
      {
        button: {
          primary: action(FDSettings.absolute_brightness),
          secondary: action(FDSettings.increase_brightness),
        },
      },
    ],
  };
  const container = document.createElement("div");
  act(() => {
    ReactDOM.render(<ActionPreview page={page} displayIndex={0} />, container);
  });
  expect(container.textContent).toContain("Set Brightness");
  expect(container.textContent).toContain("78%");
  act(() => {
    ReactDOM.render(
      <AppStateContext.Provider value={{ ctrlDown: true }}>
        <ActionPreview page={page} displayIndex={0} />
      </AppStateContext.Provider>,
      container
    );
  });
  expect(container.textContent).toContain("Increase Brightness");
  act(() => {
    ReactDOM.unmountComponentAtNode(container);
  });
});

it.each([
  [0, 3],
  [1, 1],
  [2, 2],
])("preserves setting %i and writes firmware command %i", (setting, command) => {
  const values = buttonValues(setting, 200);
  const validated = ButtonValuesSchema.validate(values);
  expect(validated.error).toBeUndefined();
  expect(validated.value.settings).toEqual(values.settings);

  const action = {
    mode: EAction.settings,
    values,
    leavePage: { enabled: false },
  };
  const pages = {
    sorted: ["page"],
    byId: {
      page: {
        displayButtons: [{ button: { primary: action, secondary: action } }],
      },
    },
  };
  const body = createButtonBody(pages);
  for (const offset of [0, ROW_SIZE / 2]) {
    expect(body[offset]).toBe(5);
    expect(body[offset + 1]).toBe(command);
    if (setting === FDSettings.absolute_brightness) {
      expect(body[offset + 2]).toBe(200);
    }
  }
});

it.each(["primary", "secondary"])(
  "reports a missing Change Page target in the %s action",
  (buttonType) => {
    const changePageAction = {
      mode: EAction.changePage,
      values: { [EAction.changePage]: "deleted-page" },
      leavePage: { enabled: false },
    };
    const noopAction = {
      mode: EAction.noop,
      values: {},
      leavePage: { enabled: false },
    };
    const pages = {
      sorted: ["page"],
      byId: {
        page: {
          displayButtons: [
            {
              button: {
                primary:
                  buttonType === "primary" ? changePageAction : noopAction,
                secondary:
                  buttonType === "secondary" ? changePageAction : noopAction,
              },
            },
          ],
        },
      },
    };

    expect(() => createButtonBody(pages)).toThrow(
      "Change Page action points to a missing page: deleted-page"
    );
  }
);
