import React from "react";
import { useIntl } from "react-intl";

export function CommunityPage() {
  const intl = useIntl();
  return <h1>{intl.formatMessage({ id: "Community page!" })}</h1>;
}
