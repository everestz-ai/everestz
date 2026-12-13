import { handleWaitlistRequest } from "@/server/waitlist";

export async function POST(request: Request) {
  return handleWaitlistRequest(request);
}
