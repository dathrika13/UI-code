import { useQuery } from "@tanstack/react-query";
import { getDashboardHomeCeoPledge } from "./apis";
import { Loader } from "../../components/Loader";
import { EmptyState } from "@/app/components/Error";

export const ClientCard = ({
  pledgeFilters,
}: {
  pledgeFilters: BaseDashboardFilters;
}) => {
  const { isError, isLoading, data } = useQuery({
    queryKey: ["get-ceo-pledge-data", pledgeFilters],
    queryFn: () => getDashboardHomeCeoPledge(pledgeFilters),
    enabled: !!pledgeFilters.period && !!pledgeFilters.year,
    refetchOnWindowFocus: false,
  });
  if (isLoading) {
    return <Loader textClass="text-white" icon={false} />;
  }

  if (isError) {
    return <EmptyState textClass="text-white" isError cloudColor={""} />;
  }

  if (!data) {
    return <EmptyState textClass="text-white" />;
  }

  return (
    <div className="p-2">
      <div className="d-flex align-items-center">
        <div className="w-25">
          <div
            style={{
              width: 125,
              height: 125,
              borderRadius: 125,
              border: "2px solid #4CAF50",
              background:
                "url(https://s3-alpha-sig.figma.com/img/eb18/58f4/a8a2b64207f8099ed7b2539504a10174?Expires=1700438400&Signature=leTit7UtU1iuYyP8QT5CLvZAHZTfwkGWB9SNpyHIXz9q95UjaaFnk~NRIMPps8L6-i7DaVN~dx~cvexfOwKBJGUo3jT~1RoMaAZ~OEckoS1UlJA1CEF9rfIgj~FVDvcYSvTvCzZZ2hGt30a3LfQnJHWEVmsgp3W6tARBeYuEyaUCtjmlzZ63dBx3A6sHm2106p2WfE52rcDKUQlLUI3jauxf-Ys72hFzBAg6~xgk4y~ErrFvLPche382IgSUjID0K4bd~hpBG8rDstfC~YW30HJxDseeoMMaCVjCW4mxtFXRspCV6QFYU~4D~v59A4KmyjteTbxevLcXIUhM~iTd8w__&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4) lightgray -49.681px -2.9px / 169.065% 224.553% no-repeat",
            }}
          />
        </div>
        <p className="ms-10 fw-semibold  text-white fs-6">
          {data.data?.[0]?.longDescription}
        </p>
      </div>
      <div className="mt-6 float-end">
        <span className="fw-bold text-white">
          {" "}
          {data.data?.[0]?.shortDescription}
        </span>
      </div>
    </div>
  );
};
