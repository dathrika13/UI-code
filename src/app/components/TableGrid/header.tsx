import { Row } from "@tanstack/react-table";
import { ActionsComponent } from "./actions";
import { DeleteGridComponent, NewAssessmentComponent } from "./deleteGrid";
import { GridSearchInput } from "./searchInput";
import { Props } from "./types";
import { ShareCredGridComponent } from "./ShareCredentials";
import { ReminderGridComponent } from "./reminderGrid";
import { ShowAssessment } from "../../modules/Assessments-Management/ShowAssessment";

export function GridHeader<T>(
  props: Props<T> & {
    searchFilter: string;
    setSearchFilter: (s: string) => void;
    values: T[];
    onDelete?: (selectionRows: Row<T>[]) => void;
    onShare?: (selectionRows: Row<T>[]) => void;
    onReminder?: (selectionRows: Row<T>[]) => void;
    onNewAssessment?: (selectionRows: Row<T>[]) => void;
    selectedRows: Row<T>[];
    isShowDeleteButton: boolean;
    isShowShareButton: boolean;
    isShowReminderButton: boolean;
  },
): JSX.Element {
  const {
    isSearchFilter,
    searchFilter,
    setSearchFilter,
    values,
    onDelete,
    onNewAssessment,
    onShare,
    onReminder,
    selectedRows,
    isShowDeleteButton,
    isShowShareButton,
    isShowReminderButton,
    ManulaFilterData,
  } = props;
  const searchInputProps = {
    ...props,
    searchFilter,
    setSearchFilter,
    ManulaFilterData,
  };
  const showDeleteAndShare = selectedRows.length >= 2;
  const ShowAssessment = selectedRows.length >= 1;
  return (
    <div className="row pb-4 pt-3">
      <div className="col-lg-6 col-md-6 col-sm-12 col-xl-4 py-3">
        {isSearchFilter && <GridSearchInput {...searchInputProps} />}
      </div>

      <div className="col-lg-6 col-md-6 col-sm-12 col-xl-8 d-flex justify-content-end flex-wrap ">
        {values.length !== 0 && isShowDeleteButton && showDeleteAndShare && (
          <>
            <DeleteGridComponent
              numberOfSelectedData={values.length}
              onDelete={() => onDelete?.(selectedRows)}
            />
          </>
        )}

        {values.length !== 0 &&
          ShowAssessment &&
          showDeleteAndShare &&
          !window.location.hash.includes("#/setup/assessments/assign") && (
            <>
              <NewAssessmentComponent
                numberOfSelectedData={values.length}
                onNewAssessment={() => onNewAssessment?.(selectedRows)}
              />
            </>
          )}

        {values.length > 1 &&
          !isShowShareButton &&
          !showDeleteAndShare &&
          !window.location.hash.includes("#/setup/assessments/assign") && (
            <ShareCredGridComponent
              numberOfSelectedData={values.length}
              onShare={() => onShare?.(selectedRows)}
            />
          )}

        {values.length !== 0 && isShowReminderButton && showDeleteAndShare && (
          <ReminderGridComponent
            numberOfSelectedData={values.length}
            onRemminder={() => onReminder?.(selectedRows)}
          />
        )}

        <ActionsComponent {...props} />
      </div>
    </div>
  );
}
