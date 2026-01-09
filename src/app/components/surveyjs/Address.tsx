import { ComponentCollection, Serializer } from "survey-core";

ComponentCollection.Instance.add({
  name: "Address",
  title: "Address",
  elementsJSON: [
    {
      type: "text",
      name: "question5",
      title: "Attention",
    },
    {
      type: "dropdown",
      name: "question2",
      title: "Country",
      placeholder: "Select Country...",
      autocomplete: "country",
    },
    {
      type: "comment",
      name: "question7",
      title: "Street 1",
      placeholder: "Select Country...",
    },
    {
      type: "comment",
      name: "question3",
      title: "Street 1",
      placeholder: "Select Country...",
    },
    {
      type: "text",
      name: "question1",
      title: "City",
    },
    {
      type: "text",
      name: "question4",
      title: "State",
    },
    {
      type: "text",
      name: "question6",
      title: "Zipcode",
    },
  ],
  onInit() {
    Serializer.addProperty("address", {
      name: "showMiddleName:boolean",
      default: false,
      category: "general",
    });
  },
});
