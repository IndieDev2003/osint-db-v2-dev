import { describe, expect, it } from "vitest";
import {
  isBlockedHostname,
  isPrivateOrReservedIp,
  validatePublicUrl,
} from "@/lib/security/ssrf";

describe("SSRF Protection & URL Validation", () => {
  it("blocks private, loopback, link-local, CGNAT, and multicast IPv4 addresses", () => {
    expect(isPrivateOrReservedIp("127.0.0.1")).toBe(true);
    expect(isPrivateOrReservedIp("10.0.0.5")).toBe(true);
    expect(isPrivateOrReservedIp("172.16.4.1")).toBe(true);
    expect(isPrivateOrReservedIp("172.31.255.254")).toBe(true);
    expect(isPrivateOrReservedIp("192.168.1.1")).toBe(true);
    expect(isPrivateOrReservedIp("169.254.169.254")).toBe(true);
    expect(isPrivateOrReservedIp("100.64.0.1")).toBe(true);
    expect(isPrivateOrReservedIp("0.0.0.0")).toBe(true);
    expect(isPrivateOrReservedIp("224.0.0.1")).toBe(true);
  });

  it("allows public IPv4 addresses", () => {
    expect(isPrivateOrReservedIp("1.1.1.1")).toBe(false);
    expect(isPrivateOrReservedIp("8.8.8.8")).toBe(false);
    expect(isPrivateOrReservedIp("93.184.215.14")).toBe(false);
    expect(isPrivateOrReservedIp("172.32.0.1")).toBe(false);
  });

  it("blocks private, loopback, link-local, ULA, and IPv4-mapped private IPv6 addresses", () => {
    expect(isPrivateOrReservedIp("::1")).toBe(true);
    expect(isPrivateOrReservedIp("::")).toBe(true);
    expect(isPrivateOrReservedIp("fc00::1")).toBe(true);
    expect(isPrivateOrReservedIp("fd12:3456:789a::1")).toBe(true);
    expect(isPrivateOrReservedIp("fe80::1")).toBe(true);
    expect(isPrivateOrReservedIp("::ffff:127.0.0.1")).toBe(true);
    expect(isPrivateOrReservedIp("::ffff:169.254.169.254")).toBe(true);
    expect(isPrivateOrReservedIp("2001:db8::1")).toBe(true);
  });

  it("allows public IPv6 addresses and IPv4-mapped public addresses", () => {
    expect(isPrivateOrReservedIp("2606:4700:4700::1111")).toBe(false);
    expect(isPrivateOrReservedIp("::ffff:1.1.1.1")).toBe(false);
  });

  it("blocks internal hostnames", () => {
    expect(isBlockedHostname("localhost")).toBe(true);
    expect(isBlockedHostname("api.localhost")).toBe(true);
    expect(isBlockedHostname("printer.local")).toBe(true);
    expect(isBlockedHostname("metadata.google.internal")).toBe(true);
    expect(isBlockedHostname("example.com")).toBe(false);
  });

  it("validates public URLs and rejects unsafe schemes, ports, and credentials", () => {
    expect(validatePublicUrl("https://example.com/path").hostname).toBe(
      "example.com",
    );
    expect(validatePublicUrl("http://example.com:80/").port).toBe("");

    expect(() => validatePublicUrl("file:///etc/passwd")).toThrow();
    expect(() => validatePublicUrl("ftp://example.com/file")).toThrow();
    expect(() => validatePublicUrl("https://user:pass@example.com/")).toThrow();
    expect(() => validatePublicUrl("https://example.com:8443/")).toThrow();
    expect(() => validatePublicUrl("http://127.0.0.1/admin")).toThrow();
  });
});
