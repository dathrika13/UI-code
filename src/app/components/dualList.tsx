import { PiDotsThreeOutlineBold } from "react-icons/pi";
import { useEffect, useState } from "react";
import { DualListBox } from "./dualListItem";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../modules/auth";
import { fetchtags, Updtetags } from "../modules/environment/api";
import toast from "react-hot-toast";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { useIntl } from "react-intl";

// Format initialAvailableItems to match the desired structure
const initialAvailableItems = [
  { id: 1, tenantId: 2070, tag: "Option One", tagOrder: 1 },
];

export function DualList({ selectedItem, setKpiFetch }) {
  const intl = useIntl();
  console.log(selectedItem);
  const mutation = Updtetags();
  const { currentUser } = useAuth();
  const [selectedItems, setSelectedItems] = useState<
    typeof initialAvailableItems
  >(selectedItem?.length > 0 ? selectedItem : []);
  const [uniqtagsList, setuniqTagList] = useState<any>([]);
  const [isHovered, setIsHovered] = useState("");

  // const tagsList = useQuery({
  //     queryKey: ["list-tags"],
  //     queryFn: () => fetchtags(currentUser?.tenantId),
  //     // enabled: Boolean(filters.period && filters.year),
  //     refetchOnWindowFocus: false,
  // });
  // console.log(tagsList.data);
  let hoverdata = "hover";

  // const fetchAndProcessTags = async () => {
  //   try {
  //     const uniqueTags = new Set<string>();
  //     const tagsList = await fetchtags(currentUser?.tenantId);

  //     for (const key in tagsList) {
  //       if (tagsList.hasOwnProperty(key)) {
  //         const tagsArray = tagsList[key];
  //         tagsArray.forEach((tags) => {
  //           tags.split(",").forEach((tag) => {
  //             const trimmedTag = tag.trim();
  //             if (trimmedTag) {
  //               uniqueTags.add(trimmedTag);
  //             }
  //           });
  //         });
  //       }
  //     }
  //     const allTags = selectedItem?.map((item) => item.tag);

  //     // Step 2: Convert tags into the required format
  //     const filteredData = Array.from(uniqueTags)?.filter(
  //       (item) => !allTags?.includes(item),
  //     );
  //     const initialAvailableItems = Array.from(filteredData)?.map(
  //       (tag, index) => ({
  //         id: index + 1,
  //         tenantId: currentUser?.tenantId,
  //         tag: tag,
  //         tagOrder: index + 1,
  //       }),
  //     );

  //     setuniqTagList(initialAvailableItems);

  //     // Output the result
  //     // return initialAvailableItems;
  //   } catch (error) {
  //     console.error("Error fetching or processing tags:", error);
  //   }
  // };

  // useEffect(() => {

  //  fetchAndProcessTags();
  //   console.log(selectedItem);
  //   setSelectedItems(
  //     selectedItem?.length > 0 && selectedItem[0].tag !== "message"
  //       ? selectedItem
  //       : [],
  //   );
  // }, [selectedItem]);

  const fetchAndProcessTags = async () => {
    try {
      const uniqueTags = new Set<string>();
      const tagsList = await fetchtags(currentUser?.tenantId);

      // Process tagsList safely
      console.log(tagsList);
      if (tagsList) {
        for (const key in tagsList) {
          if (tagsList.hasOwnProperty(key)) {
            const item = tagsList[key];
            if (item && item.tags) {
              // Check for the tags property
              const tagsArray = item.tags; // Access the tags array
              console.log(tagsArray);
              if (Array.isArray(tagsArray)) {
                tagsArray.forEach((tag) => {
                  if (typeof tag === "string") {
                    tag.split(",").forEach((singleTag) => {
                      const trimmedTag = singleTag.trim();
                      if (trimmedTag) {
                        uniqueTags.add(trimmedTag);
                      }
                    });
                  }
                });
              }
            }
          }
        }
      }
      // console.log(uniqueTags);
      // Safely get all tags from selectedItem
      console.log(selectedItem);
      const allTags = selectedItem?.length
        ? selectedItem.map((item) => item?.tag).filter(Boolean)
        : [];

      // Convert tags into the required format with null checks
      const filteredData = Array.from(uniqueTags).filter(
        (item) => item && !allTags.includes(item),
      );
      const initialAvailableItems = filteredData.map((tag, index) => ({
        id: index + 1,
        tenantId: currentUser?.tenantId,
        tag: tag,
        tagOrder: index + 1,
      }));
      console.log(initialAvailableItems);
      setuniqTagList(initialAvailableItems);
    } catch (error) {
      console.error("Error fetching or processing tags:", error);
    }
  };

  useEffect(() => {
    fetchAndProcessTags();

    // Safely handle selectedItem
    setSelectedItems(
      selectedItem?.length > 0 && selectedItem[0]?.tag !== "message"
        ? selectedItem
        : [],
    );
    setSelectedItems(
      selectedItem?.length > 0 && selectedItem[0]?.tag !== "message"
        ? selectedItem
        : [],
    );
  }, [selectedItem]);

  const savetags = async () => {
    // console.log(selectedItems);
    if (selectedItems.length === 0) {
      toast.error(intl.formatMessage({ id: "Please Select at list one tag" }));
      return;
    }
    try {
      await mutation.mutateAsync(selectedItems);
      console.log("Tags updated successfully!");
      setKpiFetch((pre) => {
        return pre + 1;
      });
    } catch (error) {
      console.error(
        intl.formatMessage({ id: "Failed to update tags:" }),
        error,
      );
    }
  };

  return (
    <div className="d-flex align-items-center gap-4 mx-0">
      <div
        className="px-2 ps-2"
        data-kt-menu-trigger={`${hoverdata}`}
        data-kt-menu-placement="bottom-end"
      >
        <div
          className="rounded p-2"
          style={{ background: "#F0F6FF" }}
          onTouchMove={() => {}}
        >
          <HiOutlineDotsVertical
            style={{ opacity: 50, color: "#A1A5B7" }}
            size={20}
          />
        </div>
      </div>
      <div
        className="menu menu-sub menu-sub-dropdown w-250px w-md-400px "
        data-kt-menu="true"
        id="kt_menu_64b7762a1b7e2"
        style={{ minHeight: "300px" }}
      >
        <div className=" d-flex  px-7 py-2 gap-3">
          {/* <div className="fs-5 text-dark fw-bold">Tags</div> */}
          <div
            className={`fs-5 fw-bold ${isHovered === "tags" ? "text-primary hover-effect" : "text-dark"}`}
            onMouseEnter={() => setIsHovered("tags")}
            // onMouseLeave={() => setIsHovered(false)}
          >
            {intl.formatMessage({ id: "Tags" })}
          </div>
          {/* <div
            className={`fs-5 fw-bold ${isHovered ==="project" ? 'text-primary hover-effect' : 'text-dark'}`}
            onMouseEnter={() => setIsHovered("project")}
            // onMouseLeave={() => setIsHovered(false)}
          >
            Project Tracker
          </div> */}
        </div>
        <div className="separator border-gray-200"></div>
        {isHovered === "tags" && (
          <div className="px-5 py-5">
            {
              <DualListBox
                availableItems={uniqtagsList}
                selectedItems={selectedItems}
                onChange={setSelectedItems}
              />
            }

            <div className="d-flex justify-content-end py-2">
              {/* <button
                type="reset"
                className="btn btn-sm btn-light btn-active-light-primary me-2"
                data-kt-menu-dismiss="true"
                onClick={() => setSelectedItems([])} // Reset selected items
              >
                Reset
              </button> */}
              <button
                type="submit"
                className="btn btn-sm btn-primary"
                data-kt-menu-dismiss="true"
                onClick={savetags}
              >
                {intl.formatMessage({ id: "Apply" })}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
