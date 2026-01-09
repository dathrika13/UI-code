import React, { useState } from "react";
import {
  MdArrowForward,
  MdArrowBack,
  MdArrowUpward,
  MdArrowDownward,
} from "react-icons/md";
import "./DualListBox.css";
import { useIntl } from "react-intl";

interface Item {
  id: number;
  tenantId: number;
  tag: string;
  tagOrder: number;
}

interface DualListBoxProps {
  availableItems: Item[];
  selectedItems: Item[];
  onChange: (selected: Item[]) => void;
}

export function DualListBox({
  availableItems: initialAvailable,
  selectedItems: initialSelected,
  onChange,
}: DualListBoxProps) {
  const intl = useIntl();
  const [available, setAvailable] = useState<Item[]>(initialAvailable);
  const [selected, setSelected] = useState<Item[]>(initialSelected);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [selectedRightIndices, setSelectedRightIndices] = useState<number[]>(
    [],
  );
  console.log(initialSelected, initialAvailable, "initialAvailable");
  const moveRight = () => {
    const itemsToMove = selectedIndices.map((index) => available[index]);
    const newAvailable = available.filter(
      (_, index) => !selectedIndices.includes(index),
    );
    const newSelected = [...selected, ...itemsToMove].map((item, index) => ({
      ...item,
      tagOrder: index + 1,
    }));

    setAvailable(newAvailable);
    setSelected(newSelected);
    setSelectedIndices([]);
    onChange(newSelected);
  };

  const moveAllRight = () => {
    const newSelected = [...selected, ...available].map((item, index) => ({
      ...item,
      tagOrder: index + 1,
    }));

    setSelected(newSelected);
    setAvailable([]);
    setSelectedIndices([]);
    onChange(newSelected);
  };

  const moveLeft = () => {
    const itemsToMove = selectedRightIndices.map((index) => selected[index]);
    const newSelected = selected
      .filter((_, index) => !selectedRightIndices.includes(index))
      .map((item, index) => ({
        ...item,
        tagOrder: index + 1,
      }));
    const newAvailable = [...available, ...itemsToMove];

    setSelected(newSelected);
    setAvailable(newAvailable);
    setSelectedRightIndices([]);
    onChange(newSelected);
  };

  const moveAllLeft = () => {
    setAvailable([...available, ...selected]);
    setSelected([]);
    setSelectedRightIndices([]);
    onChange([]);
  };

  const moveUp = () => {
    if (selectedRightIndices.length !== 1) return;
    const index = selectedRightIndices[0];
    if (index === 0) return;

    const newSelected = [...selected];
    [newSelected[index - 1], newSelected[index]] = [
      newSelected[index],
      newSelected[index - 1],
    ];
    const updatedSelected = newSelected.map((item, idx) => ({
      ...item,
      tagOrder: idx + 1,
    }));

    setSelected(updatedSelected);
    setSelectedRightIndices([index - 1]);
    onChange(updatedSelected);
  };

  const moveDown = () => {
    if (selectedRightIndices.length !== 1) return;
    const index = selectedRightIndices[0];
    if (index === selected.length - 1) return;

    const newSelected = [...selected];
    [newSelected[index], newSelected[index + 1]] = [
      newSelected[index + 1],
      newSelected[index],
    ];
    const updatedSelected = newSelected.map((item, idx) => ({
      ...item,
      tagOrder: idx + 1,
    }));

    console.log(newSelected);
    console.log(updatedSelected);

    setSelected(updatedSelected);
    setSelectedRightIndices([index + 1]);
    onChange(updatedSelected);
  };

  return (
    <div className="dual-listbox-container">
      <div className="dual-listbox-row">
        {/* Available Items */}
        <div className="dual-listbox-column">
          <h3 className="dual-listbox-title">
            {intl.formatMessage({ id: "Available" })}
          </h3>
          <select
            multiple
            className="dual-listbox-select"
            size={10}
            value={selectedIndices.map(String)}
            onChange={(e) => {
              const indices = Array.from(e.target.selectedOptions).map(
                (option) => Number(option.value),
              );
              setSelectedIndices(indices);
            }}
          >
            {available.map((item, index) => (
              <option key={item.id} value={index}>
                {item.tag}
              </option>
            ))}
          </select>
        </div>

        {/* Buttons */}
        <div className="dual-listbox-buttons">
          <button
            onClick={moveRight}
            disabled={selectedIndices.length === 0}
            className="dual-listbox-button"
          >
            <MdArrowForward className="dual-listbox-icon" />
          </button>
          <button
            onClick={moveAllRight}
            disabled={available.length === 0}
            className="dual-listbox-button"
          >
            <MdArrowForward className="dual-listbox-icon" />
            {intl.formatMessage({ id: "All" })}
          </button>
          <button
            onClick={moveLeft}
            disabled={selectedRightIndices.length === 0}
            className="dual-listbox-button"
          >
            <MdArrowBack className="dual-listbox-icon" />
          </button>
          <button
            onClick={moveAllLeft}
            disabled={selected?.length === 0}
            className="dual-listbox-button"
          >
            <MdArrowBack className="dual-listbox-icon" />
            {intl.formatMessage({ id: "All" })}
          </button>
        </div>

        {/* Selected Items */}
        <div className="dual-listbox-column">
          <h3 className="dual-listbox-title">
            {intl.formatMessage({ id: "Selected" })}
          </h3>
          <select
            multiple
            className="dual-listbox-select"
            size={10}
            value={selectedRightIndices.map(String)}
            onChange={(e) => {
              console.log(selected);
              const indices = Array.from(e.target.selectedOptions).map(
                (option) => Number(option.value),
              );
              setSelectedRightIndices(indices);
            }}
          >
            {selected?.map((item, index) => (
              <option key={item.id + item.tag} value={index}>
                {item.tag}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Up/Down Buttons */}
      <div className="dual-listbox-updown-buttons">
        <button
          onClick={moveUp}
          disabled={
            selectedRightIndices.length !== 1 || selectedRightIndices[0] === 0
          }
          className="dual-listbox-button"
        >
          <MdArrowUpward className="dual-listbox-icon" />
          {intl.formatMessage({ id: "Move Up" })}
        </button>
        <button
          onClick={moveDown}
          disabled={
            selectedRightIndices.length !== 1 ||
            selectedRightIndices[0] === selected.length - 1
          }
          className="dual-listbox-button"
        >
          <MdArrowDownward className="dual-listbox-icon" />
          {intl.formatMessage({ id: "Move Down" })}
        </button>
      </div>
    </div>
  );
}
