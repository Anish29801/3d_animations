import { NextResponse } from "next/server";
import type { ApiResponse, HealthResponse } from "@/types/api";

export function GET() {
  const response: ApiResponse<HealthResponse> = {
    data: { status: "ok" },
  };

  return NextResponse.json(response);
}
