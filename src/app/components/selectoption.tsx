import React, { useState } from "react";
import { useIntl } from "react-intl";
import Select from "react-select";

const SelectAdvanceOption = ({
  users,
  setUserContact,
  setSelectField,
}: {
  users?: any;
  setUserContact?: any;
  setSelectField?: any;
}) => {
  const intl = useIntl();

  const [menuIsOpen, setMenuIsOpen] = useState<boolean>(false);
  const handleInputChange = (inputValue: string) => {
    console.log(inputValue);
    setMenuIsOpen(inputValue.length > 0);
  };
  return (
    <>
      <Select
        // components={{ Option: CustomOption }}

        name="user"
        options={users?.data?.map((user) => ({
          label: user?.userName, // Map the username to the label
          value: String(user?.id), // Map the user ID to the value
        }))}
        onChange={(selectedOption: any) => {
          let findUser = users?.data.find(
            (ele) => ele.userName === selectedOption?.label,
          );
          setUserContact(findUser?.email);
          setSelectField({
            label: findUser?.userName ? findUser?.userName : "",
            value: String(findUser?.id),
          });
        }}
        autoFocus={true}
        onInputChange={handleInputChange}
        placeholder={intl.formatMessage({ id: "SEARCH" })}
        className="w-full"
        isSearchable={true}
        menuIsOpen={menuIsOpen}
        filterOption={(option, inputValue) =>
          option.label.toLowerCase().includes(inputValue.toLowerCase())
        }
        styles={{
          control: (base) => ({
            ...base,
            borderColor: "#e2e8f0",
            "&:hover": {
              borderColor: "#cbd5e1",
            },
          }),
          input: (base) => ({
            ...base,
            padding: "2px",
          }),
        }}
      />
    </>
  );
};

export default SelectAdvanceOption;
