// Keys must match Back-end/Node-erp/utils/projectCategories.js
export const PROJECT_CATEGORIES = [
  { key: "active_client", label: "Active Client" },
  { key: "erp_software", label: "ERP Software" },
  { key: "google_ads", label: "Google Ads" },
  { key: "meta_ads", label: "Meta Ads" },
  { key: "custom_software", label: "Custom Software" },
  { key: "website", label: "Website" },
  { key: "gmb", label: "GMB" },
  { key: "seo", label: "SEO" },
];

export const getCategoryLabel = (key) =>
  PROJECT_CATEGORIES.find((category) => category.key === key)?.label ||
  "No category";
