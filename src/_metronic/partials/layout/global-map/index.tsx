import * as am5 from "@amcharts/amcharts5";
import * as am5map from "@amcharts/amcharts5/map";
import am5geodata_worldLow from "@amcharts/amcharts5-geodata/worldLow";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader } from "../../../../app/components/Loader";
import { useQuery } from "@tanstack/react-query";
import { getDashboardHomeRickAnalytics } from "../../../../app/pages/dashboard/apis";
import { EmptyState } from "@/app/components/Error";
import { FilterMenu } from "@/app/components/FilterMenu";
import { useAuth } from "@/app/modules/auth";

export const GlobalMap = ({
  title,
  allFilter,
}: {
  title: string;
  allFilter: any;
}) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [filters, setFilters] = useState<BaseDashboardFilters>({
    month: "",
    period: "Y",
    year: "",
    quarter: "",
  });

  const _root = useRef<am5.Root | null>(null);
  const { isError, isLoading, data } = useQuery({
    queryKey: ["get-rick-analytics-data", filters],
    queryFn: () => getDashboardHomeRickAnalytics(filters),
    enabled: !!filters.year && !!filters.period,
    refetchOnWindowFocus: false,
  });

  const initiateChart = useCallback(() => {
    if (!data) return;
    const root = am5.Root.new("chartdiv");

    _root.current = root;

    let chart = root.container.children.push(
      am5map.MapChart.new(root, {
        draggable: false,
        maxZoomLevel: 1,
        panX: "none",
        panY: "none",
      }),
    );

    chart.series.push(
      am5map.MapPolygonSeries.new(root, {
        geoJSON: am5geodata_worldLow,
        exclude: ["AQ"],
        draggable: false,
      }),
    );

    const bubbleSeries = chart.series.push(
      am5map.MapPointSeries.new(root, {
        valueField: "value",
        calculateAggregates: true,
        polygonIdField: "countryCode",
      }),
    );

    const circleTemplate = am5.Template.new<am5.Circle>({});

    bubbleSeries.bullets.push(function (root) {
      let container = am5.Container.new(root, {});

      const circle = container.children.push(
        am5.Circle.new(
          root,
          {
            radius: 20,
            fillOpacity: 0.7,
            fill: am5.color(0xff0000),
            cursorOverStyle: "pointer",
            tooltipText: `{country}: [bold]{value}[/]`,
          },
          circleTemplate,
        ),
      );

      circle.events.on("click", () => {
        if (["ALL", "Customer"].includes(currentUser?.userType ?? "")) {
          navigate("/tenant/suppliers");
        }
      });

      return am5.Bullet.new(root, {
        sprite: container,
        dynamic: true,
      });
    });

    bubbleSeries.bullets.push(function (root) {
      return am5.Bullet.new(root, {
        sprite: am5.Label.new(root, {
          text: "{value.formatNumber('#.')}",
          fill: am5.color(0xffffff),
          populateText: true,
          centerX: am5.p50,
          centerY: am5.p50,
          textAlign: "center",
        }),
        dynamic: true,
      });
    });

    bubbleSeries.set("heatRules", [
      {
        target: circleTemplate,
        dataField: "value",
        min: 10,
        max: 50,
        minValue: 0,
        maxValue: 100,
        key: "radius",
      },
    ]);

    //india, us, south africa, canada, lodon
    // const locations = [
    //   {
    //     id: "IN",
    //     name: "India",
    //     value: 20,
    //   },
    //   {
    //     id: "US",
    //     name: "USA",
    //     value: 5,
    //   },
    //   {
    //     id: "SA",
    //     name: "South Africa",
    //     value: 55,
    //   },
    //   {
    //     id: "CA",
    //     name: "Canada",
    //     value: 99,
    //   },
    //   {
    //     id: "GB",
    //     name: "UK",
    //     value: 49,
    //   },
    // ];

    // if (!data) return;

    bubbleSeries.data.setAll(data.data ?? []);
  }, [data, navigate, currentUser]);

  useEffect(() => {
    initiateChart();
    return () => {
      _root.current?.dispose();
    };
  }, [initiateChart]);

  return (
    <div className="card card-xl-stretch mb-xl-8 min-h-400px mh-600px">
      <div className="d-flex justify-content-between">
        <h1 className="fs-4 fw-bold ms-4 mt-4">{title}</h1>

        <FilterMenu<BaseDashboardFilters>
          onSubmit={(values, helper) => {
            setFilters(values);
          }}
          allFilter={allFilter}
        />
      </div>
      <div className="fs-8 px-4 text-muted mt-n2 w-75">
        Energy consumption (MWh) distribution across locations, visualized in a
        pie chart for easy comparison.
      </div>
      {isLoading && <Loader />}
      {isError && <EmptyState isError />}
      {!isLoading && !isError && !data && <EmptyState />}
      {!isLoading && !isError && data && (
        <div
          id="chartdiv"
          style={{ width: "100%", height: "calc(100vh - 250px)" }}
        />
      )}
    </div>
  );
};
