import clsx from "clsx";
import flatpicker from "flatpickr";
import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";

interface IDatePickerOptions {
  value: string | Date | Date[] | string[];
  className?: string;
  placeholder?: string;
  disabled?: boolean;
  onChange: (dates: Date[]) => void;
  options?: flatpicker.Options.Options;
  name?: string;
}

interface Ref {
  instance: flatpicker.Instance | null;
}

export const FlatPicker = memo(
  forwardRef<Ref, IDatePickerOptions>(
    (
      { onChange, options, value, className, disabled, placeholder, name },
      ref,
    ) => {
      const inputRef = useRef<HTMLInputElement | null>(null);

      const instance = useRef<flatpicker.Instance | null>(null);
      const prevOptions = useRef<IDatePickerOptions["options"]>(options);

      useEffect(() => {
        if (!inputRef.current) {
          return;
        }

        if (instance.current) {
          return;
        }

        const _instance = flatpicker(inputRef.current, {
          onClose: () => {
            inputRef.current?.blur();
          },
          ...prevOptions.current,
          onChange: onChange,
          closeOnSelect: true,
        });

        instance.current = _instance;

        return () => {
          // destroy the flatpickr
          _instance.destroy();
          instance.current = null;
        };
      }, [onChange]);

      useImperativeHandle(ref, () => ({
        instance: instance.current,
      }));

      useEffect(() => {
        // Update the value gracefully
        instance.current?.setDate(value, false);
      }, [value]);

      const updateOptions = useCallback(
        (
          options: IDatePickerOptions["options"],
          checkPrevious?: boolean,
          previousOptions?: IDatePickerOptions["options"],
        ) => {
          // If the options are fresh, not options set for flat-pickr we don't need to check
          if (!checkPrevious) {
            Object.entries(options!).forEach(([key, value]) => {
              instance.current?.set(key as any, value);
            });
            return;
          }

          // comparing previous value of option & new value and then update the flatpickr instance
          Object.entries(options!).forEach(([key, value]) => {
            const _prevValue = previousOptions?.[key];
            if (_prevValue === value) {
              return;
            }
            instance.current?.set(key as any, value);
          });
        },
        [],
      );

      useEffect(() => {
        if (!prevOptions.current || !options) {
          return;
        }
        // Track the passed options and update each property gracefully
        if (Object.keys(prevOptions.current).length === 0) {
          updateOptions(options, false);
          prevOptions.current = options;
          return;
        }
        updateOptions(options, true, prevOptions.current);
      }, [options, updateOptions]);

      return (
        <input
          ref={inputRef}
          placeholder={placeholder}
          disabled={disabled}
          className={clsx(className, { disabled: "form-disabled" })}
          name={name}
          style={{ width: "230px" }}
        />
      );
    },
  ),
);
