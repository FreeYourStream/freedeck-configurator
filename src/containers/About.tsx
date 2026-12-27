import React from "react";

import packageJson from "../../package.json";
import { Label, Value } from "../lib/components/LabelValue";
import { Row } from "../lib/components/Row";
import { ScrollListContainer } from "../lib/components/ScrollListContainer";
import { TitleBox } from "../lib/components/Title";

export const About: React.FC = () => {
  return (
    <ScrollListContainer>
      <TitleBox title="FreeDeck Configurator">
        <Row>
          <Label>Version:</Label>
          <Value>{packageJson.version}</Value>
        </Row>
        <Row>
          <Label>Build:</Label>
          <Value>{__BUILD_TIME__}</Value>
        </Row>
        <Row>
          <Label>Commit:</Label>
          <Value>{__GIT_COMMIT__}</Value>
        </Row>
      </TitleBox>
    </ScrollListContainer>
  );
};
