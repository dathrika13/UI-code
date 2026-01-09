import { useEffect, useRef, useState } from "react";
import { IoAdd, IoClose } from "react-icons/io5";
import { RiCloseCircleFill } from "react-icons/ri";
import { useIntl } from "react-intl";

const EditableTags = ({ tags, onSave, item }) => {
  const intl = useIntl();

  const [isEditing, setIsEditing] = useState(false);
  const [tagsList, setTagsList] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [hoverIndex, setHoverIndex] = useState(-1);
  const [isDirty, setIsDirty] = useState(false);
  const tagInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (tags) {
      setTagsList(tags.split(",").filter((tag) => tag.trim() !== ""));
    } else {
      setTagsList([]);
    }
  }, [tags]);

  useEffect(() => {
    if (isEditing && tagInputRef.current) {
      tagInputRef.current.focus();
    }
  }, [isEditing]);

  const removeTag = (indexToRemove) => {
    const newTagsList = tagsList.filter((_, index) => index !== indexToRemove);
    setTagsList(newTagsList);
    setIsDirty(true);
  };

  const addTag = () => {
    if (newTag.trim() !== "") {
      setTagsList([...tagsList, newTag.trim()]);
      setNewTag("");
      setIsDirty(true);
      if (tagInputRef.current) {
        tagInputRef.current.focus();
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTag();
    } else if (e.key === "Escape") {
      setIsEditing(false);
      setIsDirty(false);
      if (tags) {
        setTagsList(tags.split(",").filter((tag) => tag.trim() !== ""));
      } else {
        setTagsList([]);
      }
    }
  };

  const handleSave = () => {
    if (isDirty) {
      const newTagsString = tagsList.join(",");
      if (newTagsString !== tags) {
        onSave(item, "tags", newTagsString);
      }
    }
    setIsEditing(false);
    setIsDirty(false);
  };

  const handleBlur = (e) => {
    if (
      containerRef.current &&
      !containerRef.current.contains(e.relatedTarget)
    ) {
      handleSave();
    }
  };

  const getTagColor = (tag) => {
    let hash = 0;
    for (let i = 0; i < tag.length; i++) {
      hash = tag.charCodeAt(i) + ((hash << 5) - hash);
    }
    const r = (hash & 0xff0000) >> 16;
    const g = (hash & 0x00ff00) >> 8;
    const b = hash & 0x0000ff;
    return `rgb(${r}, ${g}, ${b})`;
    // return `#3e97ff`;
  };

  return (
    <div
      ref={containerRef}
      className="d-flex flex-wrap align-items-center"
      onClick={(e) => {
        if (!isEditing) {
          setIsEditing(true);
          e.stopPropagation();
        }
      }}
      tabIndex={0}
      onBlur={handleBlur}
    >
      {tagsList.map((tag, idx) => (
        <div
          key={idx}
          className="m-1 px-3 py-1 gap-0 rounded-pill text-white d-flex align-items-center"
          style={{
            backgroundColor: getTagColor(tag),
            position: "relative",
            cursor: "pointer",
          }}
          onMouseEnter={() => setHoverIndex(idx)}
          onMouseLeave={() => setHoverIndex(-1)}
        >
          <span>{tag}</span>
          {(isEditing || hoverIndex === idx) && (
            <span
              onClick={(e) => {
                e.stopPropagation();
                removeTag(idx);
              }}
              className="ms-1 mx-0 d-flex align-items-center"
              style={{ cursor: "pointer", color: "white" }}
            >
              <RiCloseCircleFill size={16} className="m-0 p-0" />
            </span>
          )}
        </div>
      ))}

      {isEditing ? (
        <div className="d-flex align-items-center m-1">
          <input
            ref={tagInputRef}
            type="text"
            className="form-control form-control-sm"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={intl.formatMessage({ id: "Add tag" })}
            style={{
              width: "100px",
              borderRadius: "4px",
              border: "1px solid #ced4da",
            }}
            onClick={(e) => e.stopPropagation()}
          />
          {/* <button 
                        className="btn btn-sm ms-1 d-flex align-items-center justify-content-center"
                        onClick={(e) => {
                            e.stopPropagation();
                            addTag();
                        }}
                        style={{ 
                            height: '31px', 
                            width: '31px',
                            backgroundColor: '#007bff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px'
                        }}
                        title="Add Tag"
                    >
                        <IoAdd size={16} />
                    </button> */}
        </div>
      ) : (
        <div
          className="m-1 px-2 py-1 rounded d-flex align-items-center"
          style={{
            cursor: "pointer",
            backgroundColor: "#e9ecef",
            color: "#6c757d",
          }}
        >
          <IoAdd size={16} />
        </div>
      )}
    </div>
  );
};

export default EditableTags;
