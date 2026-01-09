import "./index.css"
import { useRef, useState } from 'react';
import Select from 'react-select';
import html2pdf from "html2pdf.js"


export const GHGEmissions = (): JSX.Element => {

    const reportRef = useRef<any>()

    const onExportPdf = () => {
        html2pdf().from(reportRef.current).save("GHG-EMISSION")
    }


    const countryOptions = [
        {
            label: "All locations",
            value: "all"
        },
        {
            label: "San Francisco, USA",
            value: "San Francisco, USA"
        },
        {
            label: "Toronto, Canada",
            value: "Toronto, Canada"
        },
        {
            label: "London, UK",
            value: "London, UK"
        },
        {
            label: "France, Paris",
            value: "France, Paris"
        },
        {
            label: "New Delhi, India",
            value: "New Delhi, India"
        },
        {
            label: "Shangai, China",
            value: "Shangai, China"
        }
    ]

    const [locations, setLocations] = useState({
        label: "All locations",
        value: "all"
    })

    const handleCountrySelect = (e) => {
        setLocations(e)
    }

    return (
        <div className="card rounded p-4 container">
            <h3 className="card-title align-items-start flex-column fw-bold text-gray-800">
                GHG Emissions Report
            </h3>
            <br />

            <div className='d-flex align-items-center'>
                <div className="col-sm-8 d-flex">
                    <form>
                        <label htmlFor="from">From </label>{" "}
                        <input type="date" id="from" name="from" style={{ height: "36px" }} />{"   "}
                        <label htmlFor="toDate">To </label> {" "}
                        <input type="date" id="toDate" name="toDate" style={{ height: "36px" }} />
                    </form>
                    <div style={{ margin: "0px 8px" }}>
                        <Select
                            placeholder={"Select Countr"}
                            value={locations}
                            onChange={handleCountrySelect}
                            options={countryOptions}
                        />
                    </div>
                    <button type="button" className="btn btn-outline-success d-flex align-items-center" style={{ height: "36px" }}>Go</button>
                </div>
                <div className="col-sm d-flex justify-content-end">
                    <button onClick={onExportPdf} type="button" className="btn btn-light">
                        <i className="bi bi-box-arrow-in-up"></i>
                        Export
                    </button>
                </div>
            </div>
            <br />
            <div ref={reportRef}>
                <table className="table" style={{ marginBottom: 0, position: "relative" }}>
                    <p className="text-white" style={{ position: "absolute", rotate: "270deg", top: "55%", left: "-190px" }}>GHG Protocol Standards: Corporate Scope - 1 and 2, Value Chain - Scope 3</p>
                    <thead>
                        <tr className="" style={{ background: "#c0d6b6" }}>
                            <th scope="col" className="col-sm-2 text-center border-end">Category</th>
                            <th scope="col" className="col-sm text-center border-end">Emission Source Category</th>
                            <th scope="col" className="col-sm-2 text-center"> t CO2e</th>
                        </tr>
                    </thead>
                    <tbody>

                        <tr style={{ borderBottomStyle: "hidden", position: "relative" }} className="">
                            <td className="d-flex" style={{ padding: 0, margin: 0, height: "96px" }}>
                                <div className="bg-dark col-sm border-end">Menu</div>
                                <div className="col-sm bg-dark d-flex justify-content-center align-items-center">
                                    <p className='text-white' style={{ position: "absolute", rotate: "270deg", top: "82px" }}>Scope 1</p>
                                </div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div className="d-flex" style={{ height: "96px" }}>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center">
                                        <p className='m-2'>Direct emissions arising from owned or controlled stationary sources that use fossil fuels and/or emit fugitive emissions</p></div>
                                    <div className="d-flex flex-column col-sm">
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2' />Fuels</div>
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2' />Refrigerants</div>
                                    </div>
                                </div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div className="d-flex flex-column" style={{ height: "96px" }} >
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>300</p></div>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>99 </p></div>
                                </div>
                            </td>
                        </tr>
                        <tr style={{ borderBottomStyle: "hidden" }} className="">
                            <td className="d-flex" style={{ padding: 0, margin: 0, height: "96px" }}>
                                <div className="bg-dark col-sm border-end">Menu</div>
                                <div className="col-sm bg-dark border-bottom d-flex justify-content-center align-items-center">
                                    <p style={{ rotate: "270deg" }}>Scope 1</p>
                                </div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div className="d-flex" style={{ height: "96px" }}>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center">
                                        <p className='m-2'>Direct emissions from owned or controlled mobile sources</p></div>
                                    <div className="d-flex flex-column col-sm">
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2' />Passenger vehicles</div>
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2' />Delivery vehicles</div>
                                    </div>
                                </div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div className="d-flex flex-column" style={{ height: "96px" }} >
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>33</p></div>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>33 </p></div>
                                </div>
                            </td>
                        </tr>

                        <tr style={{ borderBottomStyle: "hidden" }} className="">
                            <td className="d-flex" style={{ padding: 0, margin: 0, height: "134px" }}>
                                <div className="bg-dark col-sm border-end">Menu</div>
                                <div className="col-sm bg-dark text-white border-bottom d-flex justify-content-center align-items-center">
                                    <p style={{ rotate: "270deg" }}>Scope 2</p>
                                </div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div className="d-flex" style={{ height: "134px" }}>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center">
                                        <p className='m-2'>Location-based emissions from the generation of
                                            purchased electricity, heat, steam or cooling </p></div>
                                    <div className="d-flex flex-column col-sm">
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2' />Electricity</div>
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2' />Heat and steam</div>
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2' />Electricity for Evs</div>
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2' />District cooling</div>
                                    </div>
                                </div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div className="d-flex flex-column" style={{ height: "134px" }} >
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>90</p></div>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>104 </p></div>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>30 </p></div>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>90 </p></div>
                                </div>

                            </td>
                        </tr>

                        <tr style={{ borderBottomStyle: "hidden" }} className="">
                            <td className="d-flex" style={{ padding: 0, margin: 0, height: "70px" }}>
                                <div className="bg-dark col-sm border-end">Menu</div>
                                <div className="col-sm bg-dark text-white border-top"></div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div className="d-flex" style={{ height: "70px" }}>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center">
                                        <p className='m-2'>Fuel- and energy-related activities</p></div>
                                    <div className="d-flex flex-column col-sm">
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2' />All other fuel- and energy related activities</div>
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2' />Transmission and distribution losses</div>
                                    </div>
                                </div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div className="d-flex flex-column" style={{ height: "70px" }} >
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>100</p></div>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>98 </p></div>
                                </div>

                            </td>
                        </tr>



                        <tr style={{ borderBottomStyle: "hidden" }} className="">
                            <td className="d-flex" style={{ padding: 0, margin: 0, height: "70px" }}>
                                <div className="bg-dark col-sm border-end">Menu</div>
                                <div className="col-sm bg-dark text-white"></div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div className="d-flex" style={{ height: "70px" }}>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center">
                                        <p className='m-2'>Waste generated in operations</p>
                                    </div>
                                    <div className="d-flex flex-column col-sm">
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2' />Waste water</div>
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2' />Waste</div>
                                    </div>
                                </div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div className='d-flex flex-column' style={{ height: "70px" }}>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm text-center d-flex align-items-center" ><p className='col-sm text-end m-2'>90</p></div>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm text-center d-flex align-items-center" ><p className='col-sm text-end m-2'>80</p> </div>
                                </div>
                            </td>
                        </tr>



                        <tr style={{ borderBottomStyle: "hidden" }} className="">
                            <td className="d-flex" style={{ padding: 0, margin: 0, height: "70px" }}>
                                <div className="bg-dark col-sm border-end">Menu</div>
                                <div className="col-sm bg-dark text-white"></div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div className="d-flex" style={{ height: "70px" }}>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center">
                                        <p className='m-2'>Purchased goods</p>
                                    </div>
                                    <div className="d-flex flex-column col-sm">
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2'></p>Water supplied</div>
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2'></p>Material use</div>
                                    </div>
                                </div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div style={{ height: "70px" }} className='d-flex flex-column'>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>111</p></div>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>200</p> </div>
                                </div>
                            </td>
                        </tr>




                        <tr style={{ borderBottomStyle: "hidden" }} className="">
                            <td className="d-flex" style={{ padding: 0, margin: 0, height: "180px" }}>
                                <div className="bg-dark col-sm border-end">Menu</div>
                                <div className="col-sm bg-dark text-white d-flex justify-content-center align-items-center">
                                    <p style={{ rotate: "270deg" }}>Scope 3</p>
                                </div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div className="d-flex" style={{ height: "180px" }}>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center">
                                        <p className='m-2'>Business travel</p>
                                    </div>
                                    <div className="d-flex flex-column col-sm">
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2'></p>All transportation by air</div>
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2'></p>Emissions arising from hotel accommodation
                                            associated with business travel</div>
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2' />All transportation by sea</div>
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2' />All transportation by land, public transport,
                                            rented/leased vehicle and t</div>
                                    </div>
                                </div>
                            </td>
                            <td className="" style={{ padding: 0, margin: 0 }}>
                                <div className='d-flex flex-column' style={{ height: "180px" }}>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>101</p></div>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>301</p> </div>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>307</p></div>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='col-sm text-end m-2'>100</p> </div>
                                </div>
                            </td>
                        </tr>



                        <tr style={{ borderBottomStyle: "hidden" }} className="">
                            <td className="d-flex" style={{ padding: 0, margin: 0, height: "50px" }}>
                                <div className="bg-dark col-sm border-end">Menu</div>
                                <div className="col-sm bg-dark text-white"></div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div className='d-flex' style={{ height: "50px" }}>
                                    <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center">
                                        <p className='m-2'>Upstream transportation and distribution</p>
                                    </div>
                                    <div className="d-flex flex-column col-sm">
                                        <div className="border-dark border-opacity-50 border-end border-bottom col-sm d-flex align-items-center" ><p className='m-2'>Freighting goods</p></div>
                                    </div>
                                </div>
                            </td>
                            <td className="" style={{ padding: 0, margin: 0 }}>
                                <div className="border-dark border-opacity-50 border-end border-bottom text-center col-sm text-center d-flex align-items-center" style={{ height: "50px" }}><p className='m-2 col-sm text-end'>200</p></div>
                            </td>
                        </tr>

                        <tr>
                            <td className="d-flex" style={{ padding: 0, margin: 0, height: "100px" }}>
                                <div className="bg-dark col-sm border-end">Menu</div>
                                <div className="col-sm bg-dark text-white"></div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div className="d-flex flex-column" style={{ height: "100px" }}>
                                    <div className="col-sm border-dark border-opacity-50 border-end border-bottom d-flex align-items-center"><p className='m-2'>Employees commuting</p></div>
                                    <div className="col-sm border-dark border-opacity-50 border-end border-bottom d-flex align-items-center"><p className='m-2'>Food</p></div>
                                    <div className="col-sm border-dark border-opacity-50 border-end border-bottom d-flex align-items-center"><p className='m-2'>Home office</p></div>
                                </div>
                            </td>
                            <td style={{ padding: 0, margin: 0 }}>
                                <div className="d-flex flex-column" style={{ height: "100x" }}>
                                    <div className="col-sm border-dark border-opacity-50 border-end border-bottom d-flex align-items-center"><p className='m-2 col-sm text-end'>103</p></div>
                                    <div className="col-sm border-dark border-opacity-50 border-end border-bottom d-flex align-items-center"><p className='m-2 col-sm text-end'>105</p></div>
                                    <div className="col-sm border-dark border-opacity-50 border-end border-bottom d-flex align-items-center"><p className='m-2 col-sm text-end'>109</p></div>
                                </div>
                            </td>
                        </tr>

                    </tbody>
                </table>
                <table className="table">
                    <thead>
                        <tr className="" style={{ background: "#c0d6b6" }}>
                            <th scope="col" className="col-sm text-center">
                                <div>Total Emissions</div>
                            </th>
                            <th scope="col" className="col-sm-2 m-2 text-end">
                                <div className='' style={{ marginRight: "8px" }}>2514</div>
                            </th>
                        </tr>
                    </thead>
                </table>
            </div>
        </div>
    )
}

