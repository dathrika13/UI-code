import { useEffect, useState } from "react";
import { Tab } from "bootstrap";
import {
  MenuComponent,
  DrawerComponent,
  ScrollComponent,
  ScrollTopComponent,
  StickyComponent,
  ToggleComponent,
  SwapperComponent,
} from "../assets/ts/components";
import { ThemeModeComponent } from "../assets/ts/layout";

import { useLayout } from "./core";
import { useLang } from "../i18n/Metronici18n";

import("apexcharts");

export function MasterInit() {
  const { config } = useLayout();
  const [initialized, setInitialized] = useState(false);

  const { selectedLang } = useLang();

  useEffect(() => {
    if (!selectedLang) return;

    import(
      `../../../node_modules/apexcharts/dist/locales/${selectedLang}.json`
    ).then((data) => {
      if (!data) return;
      (window as any).Apex.chart = {
        locales: [data],
        defaultLocale: selectedLang,
      };
    });
  }, [selectedLang]);

  const pluginsInitialization = () => {
    ThemeModeComponent.init();
    setTimeout(() => {
      ToggleComponent.bootstrap();
      ScrollTopComponent.bootstrap();
      DrawerComponent.bootstrap();
      StickyComponent.bootstrap();
      MenuComponent.bootstrap();
      ScrollComponent.bootstrap();
      SwapperComponent.bootstrap();
      document.querySelectorAll('[data-bs-toggle="tab"]').forEach((tab) => {
        Tab.getOrCreateInstance(tab);
      });
    }, 500);
  };

  useEffect(() => {
    if (!initialized) {
      setInitialized(true);
      pluginsInitialization();
    }
  }, [config, initialized]);

  return <></>;
}
