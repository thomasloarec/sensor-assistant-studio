import { PROJECT_IDENTITY_ANON_KEY } from "../leadmagnet/project-identity-public-key";
import { parseHelpInput, parseHelpAnswer, type HelpInput, type HelpAnswer } from "./workshop-help";
export async function requestWorkshopHelp(
  input: HelpInput,
  signal: AbortSignal,
): Promise<HelpAnswer> {
  const url = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
  if (
    !url ||
    typeof window === "undefined" ||
    ![
      "https://sensor-pal-tester.lovable.app",
      "https://id-preview--9aff67a3-e0d0-4a40-95e1-da809f7ff333.lovable.app",
    ].includes(window.location.origin)
  )
    throw new Error("UNAVAILABLE");
  const safe = parseHelpInput(input);
  if (!safe) throw new Error("BAD_INPUT");
  const response = await fetch(url + "/functions/v1/workshop-help", {
    method: "POST",
    signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]),
    headers: {
      "content-type": "application/json",
      apikey: PROJECT_IDENTITY_ANON_KEY,
      Authorization: "Bearer " + PROJECT_IDENTITY_ANON_KEY,
    },
    body: JSON.stringify(safe),
  });
  if (!response.ok) throw new Error(response.status === 429 ? "RATE_LIMITED" : "UNAVAILABLE");
  const answer = parseHelpAnswer(await response.json());
  if (!answer) throw new Error("UNAVAILABLE");
  return answer;
}
