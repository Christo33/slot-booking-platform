export function trustedOidcUrl(value: string, allowLoopbackHttp: boolean): URL {
  const url = new URL(value);
  if (url.username || url.password || url.search || url.hash) {
    throw new Error("OIDC URL cannot contain credentials, query or fragment");
  }
  if (
    url.protocol !== "https:" &&
    !(
      allowLoopbackHttp &&
      url.protocol === "http:" &&
      ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)
    )
  ) {
    throw new Error(
      "OIDC URL requires HTTPS outside explicit loopback development",
    );
  }
  return url;
}
