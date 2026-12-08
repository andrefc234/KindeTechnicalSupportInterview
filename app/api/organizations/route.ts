import { NextResponse } from "next/server";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";

const jsonHeaders = { "content-type": "application/json" };

function requiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value.replace(/\/$/, "");
}

async function getManagementApiToken(issuerUrl: string) {
  const clientId = process.env.KINDE_M2M_CLIENT_ID;
  const clientSecret = process.env.KINDE_M2M_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      "Set KINDE_M2M_CLIENT_ID and KINDE_M2M_CLIENT_SECRET for the Kinde Management API; do not use the Back-end web app credentials here",
    );
  }

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
    audience:
      process.env.KINDE_MANAGEMENT_API_AUDIENCE ?? `${issuerUrl}/api`,
  });

  const response = await fetch(`${issuerUrl}/oauth2/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => null)) as {
      error?: string;
      error_description?: string;
    } | null;
    const details =
      errorBody?.error_description ?? errorBody?.error ?? "Unknown Kinde error";

    throw new Error(
      `Kinde token request failed with ${response.status}: ${details}`,
    );
  }

  const data = (await response.json()) as { access_token?: string };

  if (!data.access_token) {
    throw new Error("Kinde token response did not contain an access token");
  }

  return data.access_token;
}

export async function GET() {
  try {
    const { isAuthenticated } = getKindeServerSession();

    if (!(await isAuthenticated())) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401, headers: jsonHeaders },
      );
    }

    const issuerUrl = requiredEnv("KINDE_ISSUER_URL");
    const accessToken = await getManagementApiToken(issuerUrl);
    const response = await fetch(`${issuerUrl}/api/v1/organizations`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
      headers: jsonHeaders,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load organizations";

    return NextResponse.json(
      { error: message },
      { status: 500, headers: jsonHeaders },
    );
  }
}
