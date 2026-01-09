import { TableGridComponent } from "@/app/components/TableGrid";
import { Props } from "@/app/components/TableGrid/types";
import { useMemo } from "react";
import { Button } from "react-bootstrap";
import { useIntl } from "react-intl";

interface ITableItem {
  resourceId: string;
  resourceName: string;
  lastImportBy: string;
  lastImportAt: string;
  import: boolean;
  export: boolean;
  previousImportStatus?: any;
}

export const ImportExportTable = ({
  onImport,
  onExport,
}: {
  onImport: (resourceId: string) => void;
  onExport: (resourceId: string) => void;
}) => {
  const intl = useIntl();
  const gridProps = useMemo((): Props<ITableItem> => {
    const items: Props<ITableItem> = {
      columnConfig: [
        {
          id: "resourceId",
          title: "Resource ID",
          size: 150,
          render: (item) => {
            return <span>{item.resourceId}</span>;
          },
        },
        {
          id: "resourceName",
          title: intl.formatMessage({ id: "Resource Name" }),
          size: 150,
          render: (item) => {
            return <span>{item.resourceName}</span>;
          },
        },
        {
          id: "import",
          title: intl.formatMessage({ id: "Import" }),
          size: 150,
          render: (item) => {
            return (
              <Button
                onClick={() => {
                  onImport(item.resourceId);
                }}
                size="sm"
                variant="secondary"
              >
                {intl.formatMessage({ id: "Import" })}
              </Button>
            );
          },
        },
        {
          id: "export",
          title: intl.formatMessage({ id: "Export" }),
          size: 150,
          render: (item) => {
            return (
              <Button
                onClick={() => {
                  onExport(item.resourceId);
                }}
                size="sm"
                variant="secondary"
              >
                {intl.formatMessage({ id: "Export" })}
              </Button>
            );
          },
        },
        {
          id: "previousImportStatus",
          title: intl.formatMessage({ id: "Previous Import Status" }),

          size: 150,
          render: (item) => {
            return <span>--</span>;
          },
        },
      ],
      items: [
        {
          resourceId: "supplier",
          resourceName: "Suppliers",
          import: true,
          export: true,
          lastImportAt: "",
          lastImportBy: "",
        },
      ],
      messages: {
        empty: intl.formatMessage({ id: "No Data available!" }),
        error: intl.formatMessage({ id: "Error loading data" }),
      },
      Pagination: true,
      isSearchFilter: true,
    };

    return items;
  }, [onImport, onExport]);
  return <TableGridComponent {...gridProps} />;
};
