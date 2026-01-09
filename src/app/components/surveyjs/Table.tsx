import { createElement } from "react";
import { ElementFactory, Question, Serializer, SvgRegistry } from "survey-core";
import {
  SurveyQuestionElementBase,
  ReactQuestionFactory,
} from "survey-react-ui";
import { PropertyGridEditorCollection } from "survey-creator-react";
import { localization } from "survey-creator-core";
import { CiViewTable } from "react-icons/ci";
import ReactDOMServer from "react-dom/server";

const CUSTOM_TYPE = "table-grid";

// A model for the new question type
export class QuestionTableGridModel extends Question {
  getType() {
    return CUSTOM_TYPE;
  }
  get columns() {
    return this.getPropertyValue("columns");
  }
  set columns(val) {
    this.setPropertyValue("columns", val);
  }

  get rows() {
    return this.getPropertyValue("rows");
  }
  set rows(val) {
    this.setPropertyValue("rows", val);
  }
}

// Register `QuestionTableGridModel` as a model for the `color-picker` type
export function registerTableGrid() {
  ElementFactory.Instance.registerElement(CUSTOM_TYPE, (name) => {
    return new QuestionTableGridModel(name);
  });
}

// Specify display names for the question type and its properties
const locale = localization.getLocale("");
locale.qt[CUSTOM_TYPE] = "Table Grid";

// Register an SVG icon for the question type
const svg = ReactDOMServer.renderToString(<CiViewTable size={24} />);
SvgRegistry.registerIconFromSvg(CUSTOM_TYPE, svg);

// Add question type metadata for further serialization into JSON
Serializer.addClass(
  CUSTOM_TYPE,
  [
    {
      name: "rows",
      default: 2,
      category: "general",
      visibleIndex: 2, // After the Name and Title
    },
    {
      name: "columns",
      category: "general",
      default: 2,
      visibleIndex: 3, // After the Name, Title, and Color Picker type
    },
  ],
  function () {
    return new QuestionTableGridModel("");
  },
  "question"
);

// A class that renders questions of the new type in the UI
export class SurveyQuestionColorPicker extends SurveyQuestionElementBase {
  constructor(props: any) {
    super(props);
    this.state = { columns: this.question.columns, rows: this.question.rows };
  }
  get question() {
    return this.questionBase as Question & { columns: number; rows: number };
  }
  get value() {
    return this.question.value;
  }
  get disableAlpha() {
    return this.question.disableAlpha;
  }
  get type() {
    return this.question.colorPickerType;
  }

  get columns() {
    return this.question.columns;
  }

  get rows() {
    return this.question.rows;
  }

  // Support the read-only and design modes
  get style() {
    return {};
  }

  get tableData() {
    const headers: string[] = [];
    const tableData: string[][] = [];
    for (let rows = 0; rows < this.rows; rows++) {
      const row: string[] = [];
      headers.push(`Column ${rows + 1}`);
      for (let column = 0; column < this.columns; column++) {
        row.push(`Example ${column + 1}`);
      }

      tableData.push(row);
    }
    return { tableData, headers };
  }

  renderColorPicker({
    headers,
    tableData,
  }: {
    headers: string[];
    tableData: string[][];
  }) {
    return (
      <table
        id={`table-${this.question.inputId}`}
        className="table table-row-dashed table-row-gray-300 gy-7"
        style={{ display: "unset" }}
      >
        <thead>
          <tr className="fw-bolder fs-6 text-gray-800">
            {headers.map((header, index) => {
              return <td key={`th-${header}-${index}`}>{header}</td>;
            })}
          </tr>
        </thead>
        <tbody>
          {tableData.map((rows, index) => {
            return (
              <tr key={`tr-${index}`}>
                {rows.map((column, index) => {
                  return <td key={index}>{column}</td>;
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  }

  renderElement() {
    return (
      <div style={this.style} className="overflow-scroll">
        {this.renderColorPicker(this.tableData)}
      </div>
    );
  }
}

// Register `SurveyQuestionColorPicker` as a class that renders `color-picker` questions
ReactQuestionFactory.Instance.registerQuestion(CUSTOM_TYPE, (props) => {
  return createElement(SurveyQuestionColorPicker, props);
});
