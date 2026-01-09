import { useAuth } from "@/app/modules/auth";
import { FormattedMessage } from "react-intl";

export interface Menu {
  title: React.ReactNode;
  to: string;
  icon?: string;
  hasBullets?: boolean;
  children?: Menu[];
  hidden?: boolean;
  restricted?: boolean;
}

export const MAIN_MENU = (
  permissions: Record<string, string[]>,
  isAdmin?: boolean,
): Menu[] => {
  const { currentUser } = useAuth();
  const screens = Object.keys(permissions);
  // console.log(permissions["SOCIAL"].includes("13005"),"scrren in sidebar")
  //If want to show any scrren in sidebar then in hidde pass hidden:!screens.includes("SCREEN NAME")
  //If any screen which should not show in sidebar then hidden:!screens.includes("SCREEN NAME")
  //By following this only those screen will be shown which is in premissions for that role api here in permission
  // or screens valiable. those which are not in this it will not show that screen
  return [
    {
      title: <FormattedMessage id="MENU.DASHBOARD" />,
      to: "/dashboard",
      icon: "element-11",
      hidden: !screens.includes("DASHBOARDS"),
      restricted: permissions["DASHBOARDS"]?.includes("13005"),
      children: [
        {
          title: <FormattedMessage id="MENU.DASHBOARD.HOME" />,
          to: "/dashboard/home",
          hasBullets: true,
          hidden: !screens.includes("HOME"),
          restricted: permissions["HOME"]?.includes("13005"),
        },
        {
          title: <FormattedMessage id="MENU.DASHBOARD.ENVIRONMENT" />,
          to: "/dashboard/environment",
          hasBullets: true,
          hidden: !screens.includes("ENVIRONMENT"),
          restricted: permissions["ENVIRONMENT"]?.includes("13005"),
        },
        {
          title: <FormattedMessage id="MENU.DASHBOARD.SOCIAL" />,
          to: "/dashboard/social",
          hasBullets: true,
          hidden: !screens.includes("SOCIAL"),
          restricted: permissions["SOCIAL"]?.includes("13005"),
        },
        {
          title: <FormattedMessage id="MENU.DASHBOARD.GOVERNANCE" />,
          to: "/dashboard/governance",
          hasBullets: true,
          hidden: !screens.includes("GOVERNANCE"),
          restricted: permissions["GOVERNANCE"]?.includes("13005"),
        },
      ],
    },
    {
      title: <FormattedMessage id="MENU.SUPPLIERS" />,
      to: "/tenant/suppliers",
      icon: "calendar",
      hidden: !screens.includes("SUPPLIERS"),
      restricted: permissions["SUPPLIERS"]?.includes("13005"),
    },
    {
      title: <FormattedMessage id="MENU.AIDASHBOARD" />,
      to: "/search",
      icon: "support-24",
      hidden: !screens.includes("AIDASHBOARDS"),
      hasBullets: false,
      restricted: permissions["AIDASHBOARDS"]?.includes("13005"),
      children: [
        {
          title: <FormattedMessage id="MENU.AUTOFILL" />,
          to: "/search",
          // icon: "support-24",
          hidden: !screens.includes("AIDASHBOARDS"),
          hasBullets: false,
          restricted: permissions["AIDASHBOARDS"]?.includes("13005"),
        },
        {
          title: <FormattedMessage id="MENU.METRICS" />,
          to: "/metrics",
          // icon: "information-4",
          hasBullets: false,
          hidden: !screens.includes("METRICS"),
          restricted: permissions["METRICS"]?.includes("13005"),
        },
        {
          title: <FormattedMessage id="MENU.RECOMMENDATIONS" />,
          to: "/recommendations",
          // icon: "award",
          hidden: !screens.includes("RECOMMENDATIONS"),
          restricted: permissions["RECOMMENDATIONS"]?.includes("13005"),
        },
      ],
    },
    // {
    //   title: <FormattedMessage id="MENU.INSIGHTS" />,
    //   icon: "switch",
    //   to: "/insights",
    //   hidden: !screens.includes("INSIGHTS"),
    // },
    // {
    //   title: <FormattedMessage id="MENU.INCIDENT_MANAGEMENT" />,
    //   to: "/incidents",
    //   icon: "messages",
    //   children: [
    //     {
    //       to: "/incidents/incidents-management-list",
    //       title: <FormattedMessage id="MENU.INCIDENTS LIST" />,
    //       hasBullets: true,
    //     },
    //   ],
    // },
    {
      title: <FormattedMessage id="MENU.MEASURE" />,
      hasBullets: true,
      to: "/measure",
      icon: "finance-calculator",
      hidden: !screens.includes("MEASURE"),
      restricted: permissions["MEASURE"]?.includes("13005"),
      children: [
        {
          title: <FormattedMessage id="MENU.MEASURE.ENVIRONMENTAL" />,
          hasBullets: true,
          to: "/Environmental",
          icon: "finance-calculator",
          hidden: !screens.includes("MEASUREENV"),
          restricted: permissions["MEASUREENV"]?.includes("13005"),
          children: [
            {
              title: <FormattedMessage id="Generic" />,
              to: "/measure/Environmental/generic",

              // hidden: !screens.includes("GHGCALCSCOPEGEN"),
              restricted:
                permissions[
                  currentUser?.userName === "Demo.Customer"
                    ? "GHGCALCSCOPE3"
                    : "GHGCALCSCOPEGEN"
                ]?.includes("13005"),
              hidden: !screens.includes(
                currentUser?.userName === "Demo.Customer"
                  ? "GHGCALCSCOPE3"
                  : "GHGCALCSCOPEGEN",
              ),
              hasBullets: true,
            },
            {
              title: <FormattedMessage id="SCOPE1" />,
              to: "/measure/Environmental/scope1",
              hidden: !screens.includes("GHGCALCSCOPE1"),
              hasBullets: true,
              restricted: permissions["GHGCALCSCOPE1"]?.includes("13005"),
            },
            {
              title: <FormattedMessage id="SCOPE2" />,
              to: "/measure/Environmental/scope2",
              hidden: !screens.includes("GHGCALCSCOPE2"),
              hasBullets: true,
              restricted: permissions["GHGCALCSCOPE2"]?.includes("13005"),
            },
            {
              title: <FormattedMessage id="SCOPE3" />,
              to: "/measure/Environmental/scope3",
              hidden: !screens.includes("GHGCALCSCOPE3"),
              restricted: permissions["GHGCALCSCOPE3"]?.includes("13005"),
              hasBullets: true,
            },
          ],
        },
        {
          title: <FormattedMessage id="MENU.MEASURE.SOCIAL" />,
          hasBullets: true,
          to: "/Social",
          icon: "finance-calculator",
          hidden: !screens.includes("MEASURESOC"),
          restricted: permissions["MEASURESOC"]?.includes("13005"),
          children: [
            {
              title: <FormattedMessage id="HEALTHANDSAFTEY" />,
              to: "/measure/Social/healthSafety",
              hidden: !screens.includes("MEASURESOCHS"),
              hasBullets: true,
              restricted: permissions["MEASURESOCHS"]?.includes("13005"),
            },
            {
              title: <FormattedMessage id="GENDEREQUALITY" />,
              to: "/measure/Social/genderEquality",
              hidden: !screens.includes("MEASURESOCGE"),
              hasBullets: true,
              restricted: permissions["MEASURESOCGE"]?.includes("13005"),
            },
          ],
        },
        {
          title: <FormattedMessage id="MENU.MEASURE.GOVERNANCE" />,
          hasBullets: true,
          to: "/measure/social/governance",
          hidden: !screens.includes("MEASUREGOV"),
          restricted: permissions["MEASUREGOV"]?.includes("13005"),
        },
      ],
    },
    {
      title: <FormattedMessage id="MENU.PROJECT_TRACKER" />,
      to: "/project-tracker",
      icon: "calendar",
      hidden: !screens.includes("PROJECTTRACKER"),
      restricted: permissions["PROJECTTRACKER"]?.includes("13005"),
    },

    {
      title: <FormattedMessage id="MENU.REPORTS" />,
      to: "/reports",
      icon: "graph-2",
      hidden: !screens.includes("REPORTS"),
      restricted: permissions["REPORTS"]?.includes("13005"),
    },
    // {
    //   title: <FormattedMessage id="MENU.INSIGHTS" />,
    //   icon: "switch",
    //   to: "/insights",
    //   hidden: !screens.includes("INSIGHTS"),
    // },
    {
      title: <FormattedMessage id="MENU.MYASSESSMENT" />,
      to: "/my-assessment",
      icon: "people",
      hidden: !screens.includes("MYASSESSMENTS"),
      restricted: permissions["MYASSESSMENTS"]?.includes("13005"),
    },
    // {
    //   title: <FormattedMessage id="MENU.INCIDENT_MANAGEMENT" />,
    //   to: "/incidents",
    //   icon: "messages",
    //   children: [
    //     {
    //       to: "/incidents/incidents-management-list",
    //       title: <FormattedMessage id="MENU.INCIDENTS LIST" />,
    //       hasBullets: true,
    //     },
    //   ],
    // },

    {
      title: <FormattedMessage id="MY_CLIENTS" />,
      to: "/my-clients",
      icon: "people",
      hidden: !screens.includes("MYCLIENTS"),
      restricted: permissions["MYCLIENTS"]?.includes("13005"),
    },

    {
      title: <FormattedMessage id="MYESGDATA" />,
      to: "/esg-data",
      icon: "people",
      hidden: !screens.includes("MYESGDATA"),
      restricted: permissions["MYESGDATA"]?.includes("13005"),
    },
    {
      title: <FormattedMessage id="MENU.MYREQUEST" />,
      to: "/my-request",
      icon: "switch",
      hidden: !screens.includes("MYREQUEST"),
      restricted: permissions["MYREQUEST"]?.includes("13005"),
    },

    {
      // title: <FormattedMessage id="MENU.SETUP" />,
      title: <FormattedMessage id="Setup" />,
      to: "/setup",
      icon: "wrench",
      hidden: !screens.includes("SETUP"),
      restricted: permissions["SETUP"]?.includes("13005"),
      children: [
        {
          title: <FormattedMessage id="USER MANAGEMENT" />,
          hasBullets: true,
          to: "/setup/user-management/list",
          hidden: !screens.includes("USERMANAGEMENT"),
          restricted: permissions["USERMANAGEMENT"]?.includes("13005"),
        },
        {
          title: <FormattedMessage id="My Organization" />,
          hasBullets: true,
          to: "/setup/my-organization",
          hidden: !screens.includes("MYORG"),
          restricted: permissions["MYORG"]?.includes("13005"),
        },
        {
          title: <FormattedMessage id="Import & Export" />,
          hasBullets: true,
          to: "/setup/import-export",
          hidden: !screens.includes("IMPEXP"),
          restricted: permissions["IMPEXP"]?.includes("13005"),
        },
        {
          title: <FormattedMessage id="Document Repository" />,
          hasBullets: true,
          to: "/setup/documents",
          hidden: !screens.includes("DOCUMENTREPOSITORY"),
          restricted: permissions["DOCUMENTREPOSITORY"]?.includes("13005"),
        },
        {
          title: <FormattedMessage id="Assessments" />,
          hasBullets: true,
          to: "/setup/assessments/list",
          hidden: !screens.includes("ASSESSMENTS"),
          restricted: permissions["ASSESSMENTS"]?.includes("13005"),
        },
        {
          title: <FormattedMessage id="Form Designer" />,
          hasBullets: true,
          hidden: !screens.includes("FORMDESIGNER"),
          to: "/setup/form",
          restricted: permissions["FORMDESIGNER"]?.includes("13005"),
        },
        {
          title: <FormattedMessage id="Notification Templates" />,
          hasBullets: true,
          hidden: !screens.includes("NOTIFICATIONS"),
          to: "/setup/notifications/list",
          restricted: permissions["NOTIFICATIONS"]?.includes("13005"),
        },
        {
          title: <FormattedMessage id="Organization Hierarchy" />,
          hasBullets: true,
          hidden: !screens.includes("ORGHIERARCHY"),
          to: "/setup/organisation/hierarchy",
          restricted: permissions["ORGHIERARCHY"]?.includes("13005"),
        },
        {
          title: <FormattedMessage id="Workflows" />,
          hasBullets: true,
          hidden: !screens.includes("WORKFLOWS"),
          to: "/setup/bpmncomponent",
          restricted: permissions["WORKFLOWS"]?.includes("13005"),
        },
      ],
    },
    {
      title: <FormattedMessage id="Redwoods Admin" />,
      to: "/setup/others",
      icon: "briefcase",
      hidden: !screens.includes("RWADMIN"),
      restricted: permissions["RWADMIN"]?.includes("13005"),
      children: [
        {
          title: <FormattedMessage id="CUSTOMER" />,
          to: "/setup/tenant/customers",
          hasBullets: true,
          hidden: !screens.includes("CUSTOMERS"),
          restricted: permissions["CUSTOMERS"]?.includes("13005"),
        },
        {
          title: <FormattedMessage id="File attachments" />,

          to: "/setup/attachments",
          hasBullets: true,
          hidden: !screens.includes("FILEATTACH"),
          restricted: permissions["FILEATTACH"]?.includes("13005"),
        },
        {
          title: <FormattedMessage id="Send Emails" />,
          to: "/setup/send-email",
          hasBullets: true,
          hidden: !screens.includes("SENDEMAILS"),
          restricted: permissions["SENDEMAILS"]?.includes("13005"),
        },
      ],
    },
  ];
};
