import { useGenerateImageData } from "@/app/hooks/useGenerateImageData";
import { useEffect, useState } from "react";
import { HiOutlineUserCircle } from "react-icons/hi";
//--------------------
export const RenderPicture = ({ item }: { item: any }) => {
  const [image, setImage] = useState<any>();
  const [bImage, setbImage] = useState<any>(
    item.picture ? item.picture : item.userLogo,
  );
  const getImage = useGenerateImageData();
  useEffect(() => {
    if (!bImage || !!image) {
      return;
    }
    getImage(bImage).then((_image) => {
      if (!_image) {
        return;
      }
      const blobURL = URL.createObjectURL(_image);

      setImage(blobURL);
    });
  }, [bImage, getImage, image, item]);
  if (item.last_updated_on) {
    if (!item) {
      return "--";
    }
    if (!item.userName) {
      return <p>--</p>;
    }
    return (
      <div className="symbol items-center symbol-35px symbol-circle">
        {item.picture && image && (
          <img
            style={{ maxHeight: "25px", maxWidth: "25px" }}
            src={image ?? ""}
            alt=""
          />
        )}
        {!item.picture && item.userName && <HiOutlineUserCircle size={30} />}
        <span className="ms-2 text-truncate text-primary">{item.userName}</span>
      </div>
    );
  } else {
    if (!item) {
      return "--";
    }
    if (!item.userName) {
      return <p>--</p>;
    }
    return (
      <div className="symbol  mt-0 d-flex items-center symbol-35px symbol-circle">
        {item.userLogo && image && (
          <img
            style={{ maxHeight: "30px", maxWidth: "30px" }}
            src={image ?? ""}
            alt=""
          />
        )}
        {!item.userLogo && (
          <HiOutlineUserCircle size={30} style={{ color: "#dbdfe9" }} />
        )}
        <div>
          <p className="px-1 my-0 mt-1 " style={{ width: "auto" }}>
            {item?.userName}
          </p>
          {/* <p className="px-1 my-0  " style={{ maxWidth: "auto" }}>
            {item?.emailId}
          </p> */}
        </div>
      </div>
    );
  }
};
