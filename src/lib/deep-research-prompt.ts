/**
 * Fetches the deep research prompt template from the public folder.
 * The template should contain {COMPANY_NAME} and {ROLE_TITLE} placeholders.
 */
export async function fetchDeepResearchPrompt(): Promise<string> {
  const response = await fetch("/DeepResearchPrompt.md");
  if (!response.ok) {
    throw new Error("Failed to load deep research prompt template");
  }
  return response.text();
}

/**
 * Fills in the placeholders in the deep research prompt template.
 */
export function fillDeepResearchPrompt(
  template: string,
  companyName: string,
  roleTitle: string,
  companyWebsite?: string
): string {
  return template
    .replace(/{COMPANY_NAME}/g, companyName)
    .replace(/{ROLE_TITLE}/g, roleTitle)
    .replace(/{COMPANY_WEBSITE}/g, companyWebsite || "website unknown");
}
