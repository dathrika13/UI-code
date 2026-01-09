import { KTIcon } from "../../../_metronic/helpers"

export const SuccessBanner = ({ message, setMessage }): JSX.Element | null => {

    if (message === "" || !message) return null
    return (
        <div className="d-flex justify-content-between align-items-center bg-success text-white p-1">
            <span>{message}</span>
            <span className="cursor-pointer" onClick={() => setMessage("")}>
                <KTIcon iconName="cross" className="fs-2 text-white" />
            </span>
        </div>
    )
}
export const FailureBanner = ({ message, setMessage }): JSX.Element | null => {
    if (message === "" || !message) return null
    return (
        <div className="d-flex justify-content-between align-items-center bg-danger text-white p-1">
            <span>{message}</span>
            <span className="cursor-pointer" onClick={() => setMessage("")}>
                <KTIcon iconName="cross" className="fs-2 text-white" />
            </span>
        </div>
    )
}