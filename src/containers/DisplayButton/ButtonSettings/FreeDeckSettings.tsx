import React from "react";

import {
  EAction,
  FDSettings,
  FDSettingsLabels,
} from "../../../definitions/modes";
import { ButtonSetting } from "../../../generated";
import { Label, Value } from "../../../lib/components/LabelValue";
import { Row } from "../../../lib/components/Row";
import { FDSelect } from "../../../lib/components/SelectInput";
import { FDSlider } from "../../../lib/components/Slider";

export const FreeDeckSettings: React.FC<{
  values: ButtonSetting["values"];
  setValues: (values: ButtonSetting["values"]) => void;
}> = ({ values, setValues }) => {
  return (
    <>
      <Row>
        <Label>Setting</Label>
        <FDSelect
          className="w-48"
          value={values[EAction.settings].setting}
          onChange={(value) =>
            setValues({
              ...values,
              [EAction.settings]: {
                ...values[EAction.settings],
                setting: value,
              },
            })
          }
          options={[
            {
              text: FDSettingsLabels[FDSettings.decrease_brightness],
              value: FDSettings.decrease_brightness,
            },
            {
              text: FDSettingsLabels[FDSettings.increase_brightness],
              value: FDSettings.increase_brightness,
            },
            {
              text: FDSettingsLabels[FDSettings.absolute_brightness],
              value: FDSettings.absolute_brightness,
            },
          ]}
        />
      </Row>
      {values[EAction.settings].setting === FDSettings.absolute_brightness && (
        <Row>
          <FDSlider
            value={values[EAction.settings].value || 128}
            min={1}
            max={255}
            onChange={(e) =>
              setValues({
                ...values,
                [EAction.settings]: {
                  ...values[EAction.settings],
                  value: e.target.valueAsNumber,
                },
              })
            }
          />
          <Value>
            {(((values[EAction.settings].value || 128) / 255) * 100).toFixed(0)}
            %
          </Value>
        </Row>
      )}
    </>
  );
};
