import { useIntl } from "react-intl";
import { z } from "zod";

// const intl = useIntl();

// export const settingSchema = z.object({
//   name: z
//     .string({ required_error: intl.formatMessage({ id: "NAME_REQUIRED" }) })
//     .min(1, intl.formatMessage({ id: "NAME_REQUIRED" })),
//   // .max(50, "Name must be between 1 to 50 characters"),
//   displayName: z
//     .string({ required_error: intl.formatMessage({ id: "DISPLAY_NAME_REQUIRED" }) })
//     .min(1, intl.formatMessage({ id: "DISPLAY_NAME_REQUIRED" })),
//   // .max(50, "Display Name must be between 1 to 50 characters"),
//   pcFirstName: z
//     .string({ required_error: intl.formatMessage({ id: "SIGNUP.FIRST_NAME_REQUIRED" }) })
//     .min(1, intl.formatMessage({ id: "SIGNUP.FIRST_NAME_REQUIRED" })),
//   // .max(15, "First Name  must be between 1 to 15 characters"),
//   // pcLastName: z.string({ required_error: "Last name is optional" }).optional(),
//   pcLastName: z
//     .string({ required_error: intl.formatMessage({ id: "SIGNUP.LAST_NAME_REQUIRED" }) })
//     .min(1, intl.formatMessage({ id: "SIGNUP.LAST_NAME_REQUIRED" })),
//   // .max(15, "Last Name  must be between 1 to 15 characters"),
//   pcEmail: z
//     .string({ required_error: intl.formatMessage({ id: "EMAIL_REQUIRED" }) })
//     .email(intl.formatMessage({ id: "INVALID_EMAIL" }))
//     .refine(
//       (value) => {
//         const strValue = value.toString().trim();
//         return strValue !== "";
//       },
//       //empty field
//       {
//         message: intl.formatMessage({ id: "EMAIL_REQUIRED" }),
//       },
//     ),
//   pcMobilePhoneNumber: z
//     .union([z.string(), z.number()])
//     .refine(
//       (value) => {
//         const strValue = value.toString().trim();
//         return strValue !== "";
//       },
//       {
//         message: intl.formatMessage({ id: "FIELD_REQUIRED" }),
//       },
//     )
//     .refine(
//       (value) => {
//         const strValue = value.toString();
//         return strValue.length >= 8;
//       },
//       {
//         message: "Mobile number must be at least 8 digits",
//       },
//     )
//     .transform((value) => Number(value)), // Convert to number after validation
//   // pcBusinessPhoneNumber:  z
//   // .union([z.string(), z.number()])
//   // .refine(
//   //   (value) => {
//   //     const strValue = value.toString().trim();
//   //     return strValue !== "";
//   //   },
//   //   {
//   //     message: "This field is Required",
//   //   },
//   // )
//   // .refine(
//   //   (value) => {
//   //     const strValue = value.toString();
//   //     return strValue.length >= 8;
//   //   },
//   //   {
//   //     message: "Mobile number must be at least 8 digits",
//   //   },
//   // )
//   // .transform((value) => Number(value)),

//   // hqCountry: z
//   //   .string({ required_error: "Country is Required" })
//   //   .min(1)
//   //   .refine((value) => value !== "", {
//   //     message: "Country is Required",
//   //   }),

//   // defLang: z
//   //   .string({ required_error: "Language is Required" })
//   //   .min(1)
//   //   .refine((value) => value !== "", {
//   //     message: "Language is Required",
//   //   }),
//   // defCurrency: z
//   //   .string({ required_error: "Country is Required" })
//   //   .min(1)
//   //   .refine((value) => value !== "", {
//   //     message: "Currency is Required",
//   //   }),
//   // esgScore: z
//   //   .union([z.string(), z.number()])
//   //   .refine(
//   //     (value) => {
//   //       const strValue = value.toString().trim();
//   //       return strValue !== "";
//   //     },
//   //     {
//   //       message: "This field is Required",
//   //     },
//   //   )
//   //   .transform((value) => {
//   //     if (typeof value === "string") {
//   //       const parsed = parseFloat(value);
//   //       if (isNaN(parsed)) {
//   //         throw new Error("Invalid number format");
//   //       }
//   //       return parsed;
//   //     }
//   //     return value;
//   //   })

//   //   .refine(
//   //     (value) => {
//   //       const strValue = value.toString();
//   //       const parts = strValue.split(".");
//   //       if (value < 0 || value > 100) return false;
//   //       if (parts.length === 1) return true;
//   //       if (parts.length === 2 && parts[1].length <= 2) return true;
//   //       return false;
//   //     },
//   //     {
//   //       message: "ESG Score must be between 1 and 100 decimal",
//   //     },
//   //   ),
//   // badge: z.string({ required_error: "Badge is required" }).optional(),
//   // uidValue: z.string().optional(),
//   // uidType: z.string({ required_error: "Type is required" }).optional(),
//   // category: z
//   //   .string()
//   //   .min(2, "Please select type")
//   //   .refine((value) => value !== "", {
//   //     message: "Category is Required",
//   //   }),
//   // tier: z.string().refine((value) => value !== "", {
//   //   message: "Tier is Required",
//   // }),
// });

export const contactschema = z.object({
  // tenantContacts: z.array(
  //   z.object({
  //     firstName: z
  //       .string({ required_error: "First Name is Required" })
  //       .min(1, "First Name is Required")
  //       .max(15, "First Name must be between 1 to 15 characters"),
  //     lastName: z
  //       .string()
  //       .min(1, "Last Name is Required")
  //       .max(15, "last Name Name must be between 1 to 15 characters"),
  //     email: z.string().email("Invalid email").min(1, "Email is Required"),
  //     mobile: z
  //       .number()
  //       .refine((value) => value.toString().length >= 8, {
  //         message: "Mobile number must be at least 8 digits",
  //       })
  //       .transform((value) => Number(value)),
  //     workPhone: z
  //       .number()
  //       .refine((value) => value.toString().length >= 8, {
  //         message: "Mobile number must be at least 8 digits",
  //       })
  //       .transform((value) => Number(value)),
  //   }),
  // ),
});

export const addressschema = z.object({
  // tenantAddresses: z.array(
  //   z.object({
  //     street1: z
  //       .string({ required_error: "Address Field is required" })
  //       .min(1, "Address Field is required"),
  //     street2: z.string({ required_error: "Street 2 is Required" }).optional(),
  //     city: z
  //       .string({ required_error: "City is Required" })
  //       .min(1, "City is Required")
  //       .max(15, "City must be between 1 to 15 characters"),
  //     state: z
  //       .string()
  //       .min(2, "Please select type")
  //       .refine((value) => value !== "", {
  //         message: "state is Required",
  //       }),
  //     country: z
  //       .string()
  //       .min(2, "Please select type")
  //       .refine((value) => value !== "", {
  //         message: "country is Required",
  //       }),
  //     locale: z
  //       .string({ required_error: "Locale is Required" })
  //       .min(2, "Please select type")
  //       .refine((value) => value !== "", {
  //         message: "Language is Required",
  //       }),
  //     currency: z
  //       .string({ required_error: "currency type is Required" })
  //       .min(2, "Please select type")
  //       .refine((value) => value !== "", {
  //         message: "currency is Required",
  //       }),
  //   }),
  // ),
});
