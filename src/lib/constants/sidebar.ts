const withBase = (path: string) => {
  const base = (import.meta.env.BASE_URL ?? "/").replace(/\/*$/, "/");
  return `${base}${path.replace(/^\//, "")}`;
};

export type UserType = "nbfc" | "bank" | "admin";

export const getSidebarByUser = (userType: UserType): SidebarItem[] => {
  console.log("userType", userType);
  const overview = {
    to: "/overview",
    label: "Overview",
    icon: withBase("/images/icons/overview_sidebar.svg"),
    match: ["/overview"],
  };

  // const applications = {
  //   to: "/applications",
  //   label: "Applications",
  //   icon: withBase("/images/icons/history_sidebar.svg"),
  //   match: ["/applications"],
  // };

  // const loans = {
  //   to: "/loans",
  //   label: "Loans",
  //   icon: withBase("/images/icons/history_sidebar.svg"),
  //   match: ["/loans"],
  // };

  const buyout = {
    to: "/upload-pool-file",
    label: "Buyout",
    icon: withBase("/images/icons/upload_pool_file_sidebar.svg"),
    match: ["/upload-pool-file", "/uploads"],
  };

  const batchList = {
    to: "/batch-list",
    label: "Batch List",
    icon: withBase("/images/icons/history_sidebar.svg"),
    match: ["/batch-list"],
  };

  const loanLists = {
    to: "/loan-lists",
    label: "Loan Lists",
    icon: withBase("/images/icons/history_sidebar.svg"),
    match: ["/loan-lists"],
  };

  const nbfcOnboarding = {
    to: "/onboarding",
    label: "NBFC Onboarding",
    icon: withBase("/images/icons/nbfc_sidebar.svg"),
    match: ["/onboarding"],
  };

  const nbfcList = {
    to: "/nbfc-list",
    label: "NBFC List",
    icon: withBase("/images/icons/nbfc_sidebar.svg"),
    match: ["/nbfc", "/nbfc-list"],
  };

  const collection = {
    to: "/collection",
    label: "Collections",
    icon: withBase("/images/icons/upload_pool_file_sidebar.svg"),
    match: ["/collection"],
  };

  // const forclosure_upload = {
  //   to: "/forclosure",
  //   label: "Forclosure Upload",
  //   icon: withBase("/images/icons/upload_pool_file_sidebar.svg"),
  //   match: ["/forclosure"],
  // };

  const apiDocs = {
    to: "/api-documentation",
    label: "API Documentation",
    icon: withBase("/images/icons/nbfc_sidebar.svg"),
    match: ["/api-documentation"],
  };

  // const dataTab = {
  //   to: "/data",
  //   label: "Data",
  //   icon: withBase("/images/icons/reports_sidebar.svg"),
  //   match: ["/data"],
  // };

  const adminExtras: SidebarItem[] = [
    {
      to: "/manage-user",
      label: "User Management",
      icon: withBase("/images/icons/manager_user_sidebar.svg"),
      match: ["/manage-user"],
    },
    // {
    //   to: "/activity",
    //   label: "Activity",
    //   icon: withBase("/images/icons/reports_sidebar.svg"),
    //   match: ["/activity"],
    // },
    // {
    //   to: "/reports",
    //   label: "Reports & Analytics",
    //   icon: withBase("/images/icons/reports_sidebar.svg"),
    //   match: ["/reports"],
    // },
    {
      to: "/rlr-config",
      label: "Lending Rate Config",
      icon: withBase("/images/icons/nbfc_sidebar.svg"),
      match: ["/rlr-config"],
    },
    {
      to: "/gold-rate",
      label: "Gold Rate Config",
      icon: withBase("/images/icons/nbfc_sidebar.svg"),
      match: ["/gold-rate"],
    },
  ];

  switch (userType) {
    case "nbfc":
      return [
        overview,
        // applications,
        // loans,
        buyout,
        batchList,
        loanLists,
        collection,
        // forclosure_upload,
        apiDocs,
        // dataTab,
      ];

    default:
      return [
        overview,
        nbfcOnboarding,
        nbfcList,
        // applications,
        // loans,
        buyout,
        batchList,
        loanLists,
        collection,
        // forclosure_upload,
        ...adminExtras,
        apiDocs,
        // dataTab,
      ];
  }
};
