import { useEffect, useRef } from "react"
import { SelectboxProps } from "./types"

export function Selectbox(props: SelectboxProps) {
    const { indeterminate, disabled, checked, onChange } = props
    const ref = useRef<any>(null)

    useEffect(() => {
        if (typeof indeterminate === "boolean") [
            ref.current.indeterminate = indeterminate
        ]
    }, [ref, indeterminate])

    return (
        <div className="form-check form-check-sm form-check-custom form-check-solid me-3">
            <input
                ref={ref}
                className="form-check-input"
                type="checkbox"
                disabled={disabled}
                data-kt-check-target="#kt_table_users .form-check-input"
                checked={checked}
                onChange={onChange}
            />
        </div>
    )
}