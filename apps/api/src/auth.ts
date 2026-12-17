import {
  Controller,
  Get,
  Headers,
  Inject,
  UnauthorizedException,
} from "@nestjs/common";
import { createRemoteJWKSet, jwtVerify } from "jose";
import type { ExternalIdentity } from "../../../libs/contracts";
import { trustedOidcUrl } from "../../../libs/config/oidc";

export const TOKEN_VERIFIER = Symbol("TOKEN_VERIFIER");

export class AccessTokens {
  private readonly issuer: string;
  private readonly keys: ReturnType<typeof createRemoteJWKSet>;

  constructor(issuer: string, allowLoopbackHttp: boolean) {
    const trusted = trustedOidcUrl(issuer, allowLoopbackHttp);
    this.issuer = trusted.href.replace(/\/$/, "");
    this.keys = createRemoteJWKSet(
      new URL(this.issuer + "/protocol/openid-connect/certs"),
      {
        timeoutDuration: 1000,
        cooldownDuration: 5000,
        cacheMaxAge: 300000,
      },
    );
  }

  async identity(header: string | undefined): Promise<ExternalIdentity> {
    const token =
      header &&
      header.length <= 8192 &&
      /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/i.exec(header)?.[1];
    if (!token) throw new UnauthorizedException();
    try {
      const { payload } = await jwtVerify(token, this.keys, {
        issuer: this.issuer,
        audience: "slot-api",
        algorithms: ["RS256"],
        requiredClaims: ["sub", "iss", "aud", "exp", "iat", "typ"],
      });
      if (
        payload.typ !== "Bearer" ||
        (payload.azp !== "slot-web" && payload.azp !== "slot-mobile") ||
        typeof payload.sub !== "string" ||
        !payload.sub ||
        payload.sub.length > 255
      )
        throw new Error("Invalid access-token claims");
      return { issuer: this.issuer, subject: payload.sub };
    } catch {
      throw new UnauthorizedException();
    }
  }
}

@Controller("v1/identity")
export class IdentityController {
  constructor(
    @Inject(TOKEN_VERIFIER) private readonly verifier: AccessTokens,
  ) {}

  @Get("me")
  me(@Headers("authorization") authorization?: string) {
    return this.verifier.identity(authorization);
  }
}
