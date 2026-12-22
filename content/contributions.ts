// Hand-curated list of open-source contributions surfaced on /contributions.
// These are short, link-out "impact" items (CVEs, merged PRs, reported issues,
// misc contributions) — not long-form posts. Edit this array to add entries;
// the page reads it directly. Newest `date` renders first.

export type ContributionType = "cve" | "advisory" | "pr" | "issue" | "contrib";

export interface Contribution {
  /** Drives the badge colour + the "All / CVE / PR / Issue" filter. */
  type: ContributionType;
  /** Short reference shown in the window chrome, e.g. "CVE-2024-1234" or "#1423". */
  ref: string;
  /** Human title / one-liner headline. */
  title: string;
  /** Project or vendor the work landed in, e.g. "go-redis" or "kubernetes/kubernetes". */
  target: string;
  /** One or two sentences on what it was. */
  description: string;
  /** ISO date (YYYY-MM-DD). Used for sorting + display. */
  date: string;
  /** Free-text state pill, e.g. "Published", "Merged", "Open", "Acknowledged". */
  status: string;
  /** Outbound link to NVD / GitHub / advisory. */
  url: string;
  /** Optional extra labels rendered as chips. */
  tags?: string[];
}

// Labels + accent hues per type. Colours are Tailwind utility classes so they
// respect light/dark automatically.
//
// The -400 steps carry the badge label comfortably on the near-black dark
// surface (6.5:1 and up) but collapse against white — yellow-400 lands at
// 1.47:1, orange-400 at 2.09:1, well under the 4.5:1 that 11px uppercase text
// needs. Light mode therefore uses darker steps of the same hue and dark mode
// keeps the originals. Yellow takes an extra step because it is the brightest
// hue of the set and -700 alone still reads at 4.32:1.
export const TYPE_META: Record<
  ContributionType,
  { label: string; badge: string }
> = {
  cve: {
    label: "CVE",
    badge:
      "border-red-700/40 bg-red-700/10 text-red-700 dark:border-red-400/40 dark:bg-red-400/10 dark:text-red-400",
  },
  advisory: {
    label: "Advisory",
    badge:
      "border-orange-800/40 bg-orange-800/10 text-orange-800 dark:border-orange-400/40 dark:bg-orange-400/10 dark:text-orange-400",
  },
  pr: {
    // emerald-700 is the accent hue one step darker: --accent is emerald-600 in
    // light, which only reaches 3.3:1 behind the badge tint. Border and fill
    // still track the token, so a change of accent still carries.
    label: "PR",
    badge:
      "border-accent/40 bg-accent/10 text-emerald-700 dark:text-accent",
  },
  issue: {
    label: "Issue",
    badge:
      "border-yellow-800/40 bg-yellow-800/10 text-yellow-800 dark:border-yellow-400/40 dark:bg-yellow-400/10 dark:text-yellow-400",
  },
  contrib: {
    label: "Contrib",
    badge:
      "border-sky-700/40 bg-sky-700/10 text-sky-700 dark:border-sky-400/40 dark:bg-sky-400/10 dark:text-sky-400",
  },
};

// --- Entries -----------------------------------------------------------------
export const contributions: Contribution[] = [
  {
    type: "advisory",
    ref: "GHSA-f3rx-4p9r-fvwv",
    title:
      "EXT4Reader trusts extent counts and directory entry lengths from a container's own filesystem, so a container can crash the API server",
    target: "apple/containerization",
    description:
      "container export and container commit parse the container's root filesystem on the host with EXT4Reader, inside the API server that all of the user's containers share. The reader looped over the entry count in an extent header, and followed the record and name lengths in a directory entry, without checking either against the bytes it actually had, so an oversized value made it slice past the end of the buffer and the Swift runtime aborted the process. Root in a default container can write those fields through the block device, with no extra capabilities and no --privileged. The impact is a crash only: no memory is read or written outside the buffer. Present since the first release. Rated medium, fixed in containerization 0.60.1 and container 1.8.0; credited in the advisory as a finder.",
    date: "2026-12-15",
    status: "Published",
    url: "https://github.com/apple/containerization/security/advisories/GHSA-f3rx-4p9r-fvwv",
    tags: ["swift", "security", "dos", "ext4"],
  },
  {
    type: "advisory",
    ref: "GHSA-rq7v-q562-vwcq",
    title:
      "Symlinks in a tar archive let a write land outside the extraction directory",
    target: "argoproj/argo-cd",
    description:
      "The tar extractor checked each entry's destination path as text and never resolved symlinks that earlier entries in the same archive had already created, so an archive could chain two symlinks, point the second out of the destination and then write a regular file through that chain. The write landed outside the extraction directory and extraction still reported success. It is reachable on the repo-server through the GetManifestsWithFiles API behind local diffs and syncs, which anyone who can view an Application can call including the built-in role:readonly, and in Config Management Plugin sidecars, where the write can replace the plugin's own executable. Present since 2.4.0. CVSS 8.5, fixed in 3.3.16, 3.4.11, 3.5.5 and 3.6.0-rc3; credited in the advisory as an independent reporter.",
    date: "2026-11-20",
    status: "Published",
    url: "https://github.com/argoproj/argo-cd/security/advisories/GHSA-rq7v-q562-vwcq",
    tags: ["go", "security", "path-traversal", "cwe-59"],
  },
  {
    type: "cve",
    ref: "CVE-2026-112339",
    title:
      "The fluent-forward module verifies the collector's certificate chain but never the name on the certificate",
    target: "wazuh/wazuh",
    description:
      "wm_fluent_ssl_ctx loaded the configured <ca_file> and switched peer verification on, so the chain was checked, but nothing ever bound the certificate to a name: no hostname call, and no use of Wazuh's own check_x509_cert that the agent enrollment path already calls after chain validation. Any host holding a certificate issued by that same CA was accepted as the collector whatever name it carried and whatever <address> the module was pointed at, so an on-path attacker could impersonate the Fluentd collector and read the forwarded telemetry while the logs showed an ordinary verified connection. CVSS 5.9, fixed in 4.14.9.",
    date: "2026-11-06",
    status: "Published",
    url: "https://github.com/wazuh/wazuh/security/advisories/GHSA-v8ww-qhjh-j6w9",
    tags: ["c", "security", "tls", "cwe-297"],
  },
  {
    type: "advisory",
    ref: "VULN-206696",
    title:
      "A sanitization-order defect in kiota's Javadoc escaping lets a crafted OpenAPI description execute arbitrary Java at class-init",
    target: "microsoft/kiota",
    description:
      "kiota generate -l java never neutralized the Javadoc terminator */ in text taken from the OpenAPI description, so a crafted description field closed the generated doc comment and the remainder was emitted as Java source, running as soon as the developer compiled and loaded the client. The strip exists in RemoveInvalidDescriptionCharacters and every sibling language writer defends the same sink; Java is the only one whose passes run in the wrong order. Recognized under MSRC Special Mentions, fix pending.",
    date: "2026-11-03",
    status: "Acknowledged",
    url: "https://msrc.microsoft.com/special-mention",
    tags: ["csharp", "security", "code-injection", "cwe-94"],
  },
  {
    type: "advisory",
    ref: "GHSA-q747-mqgr-4gh7",
    title: "Phone numbers can be claimed before they are verified",
    target: "better-auth/better-auth",
    description:
      "Sign-up and other flows stored a phone number on an account before anyone proved they owned it, and phone OTP sign-in looked the account up by number without requiring phoneNumberVerified. An attacker could save a victim's number on an account they control, so the victim's own valid code signed them into the attacker's account. Verification codes also shared a namespace with other flows, so a predictable record identifier cancelled another user's pending code. CVSS 8.1, fixed in 1.7.16.",
    date: "2026-11-03",
    status: "Published",
    url: "https://github.com/better-auth/better-auth/security/advisories/GHSA-q747-mqgr-4gh7",
    tags: ["typescript", "security", "authentication", "cwe-287"],
  },
  {
    type: "advisory",
    ref: "GHSA-x8j7-xh58-rv6x",
    title:
      "Stripe plugin: billing actions can target another customer's Stripe account",
    target: "better-auth/better-auth",
    description:
      "stripeCustomerId lived on the user record without input: false, so the generic sign-up and update-user routes accepted it and a user could replace their own with another customer's. The billing portal, checkout and webhook handling then treated that customer as theirs, exposing invoices and billing details and allowing payment-method, cancellation and plan changes. CVSS 5.9, fixed in @better-auth/stripe 1.7.16.",
    date: "2026-11-03",
    status: "Published",
    url: "https://github.com/better-auth/better-auth/security/advisories/GHSA-x8j7-xh58-rv6x",
    tags: ["typescript", "security", "access-control", "cwe-639"],
  },
  {
    type: "advisory",
    ref: "GHSA-c85h-5mrr-mgx4",
    title: "Organization admins can invite an owner with a padded role name",
    target: "better-auth/better-auth",
    description:
      "The organization plugin compared the raw invitation role against the creator role, while every later check split and trimmed it, so \" owner\" passed the non-owner guard and became owner once the invitation was accepted. An admin could invite an account they control as a real owner, which can then delete the organization and remove the original owners. CVSS 4.9, fixed in 1.7.16.",
    date: "2026-11-03",
    status: "Published",
    url: "https://github.com/better-auth/better-auth/security/advisories/GHSA-c85h-5mrr-mgx4",
    tags: ["typescript", "security", "privilege-escalation", "cwe-863"],
  },
  {
    type: "advisory",
    ref: "GHSA-gv75-j3v8-3crm",
    title:
      "Passkey verification does not enforce origin or user verification",
    target: "better-auth/better-auth",
    description:
      "The passkey handlers took the expected WebAuthn origin from the request rather than from configuration, and never checked the user-verification flag they had asked the authenticator to set. A passkey could be registered or used without the PIN or biometric the application required, and a response minted on another origin under the same rpID was accepted. CVSS 3.1, fixed in @better-auth/passkey 1.7.16.",
    date: "2026-11-03",
    status: "Published",
    url: "https://github.com/better-auth/better-auth/security/advisories/GHSA-gv75-j3v8-3crm",
    tags: ["typescript", "security", "webauthn", "cwe-346"],
  },
  {
    type: "advisory",
    ref: "Apple 149035",
    title:
      "Missing headroom check on TX checksum offset causes kernel OOB copy",
    target: "apple/xnu",
    description:
      "Skywalk's TX metadata validation checked the checksum start offset against the packet length but never against its headroom, so dp_copy_to_dev_pkt computed start minus headroom, wrapped it as a uint16_t and used it as a copy length. An unprivileged process reached it over NECP on stock Wi-Fi and panicked the kernel. Fixed in iOS 27, iPadOS 27 and macOS Golden Gate 27, credited under Kernel.",
    date: "2026-09-14",
    status: "Acknowledged",
    url: "https://support.apple.com/en-us/149035",
    tags: ["c", "security", "kernel", "cwe-191"],
  },
  {
    type: "cve",
    ref: "CVE-2026-74035",
    title:
      "An empty password bypasses both the password policy and the reserved user guard in security.update_user",
    target: "wazuh/wazuh",
    description:
      "update_user kept the length check, the complexity check and the reserved-user guard behind an if password: block, and an empty string is falsy in Python, so all three were skipped. The ORM had no reserved-ID check of its own, so a delegated user administrator could blank the password of the wazuh superuser and sign in as it over basic auth. CVSS 7.2, fixed in 4.14.8.",
    date: "2026-10-13",
    status: "Published",
    url: "https://github.com/wazuh/wazuh/security/advisories/GHSA-27gv-q7q6-f5qh",
    tags: ["python", "security", "privilege-escalation", "cwe-269"],
  },
  {
    type: "cve",
    ref: "CVE-2026-93346",
    title:
      "API brute-force protection is still bypassable by concurrent login requests",
    target: "wazuh/wazuh",
    description:
      "An earlier fix put the per-IP failed-login counter behind a lock, which made its updates atomic but left the window between the block check at the start of a request and the failure only counted after credential validation. Concurrent requests all clear the check before any failure lands, so max_login_attempts stops applying; a local simulation put 100 of 100 parallel attempts through a limit of 5. CVSS 5.3, fixed in 4.14.8.",
    date: "2026-10-13",
    status: "Published",
    url: "https://github.com/wazuh/wazuh/security/advisories/GHSA-crrg-5qvw-8wjx",
    tags: ["python", "security", "race-condition", "cwe-307"],
  },
  {
    type: "advisory",
    ref: "GHSA-r4xp-prcw-77qf",
    title: "OAuth Proxy lets an attacker sign in as another user",
    target: "better-auth/better-auth",
    description:
      "The OAuth Proxy plugin trusted any profile it could decrypt, and with a cookie state store it shared a secret with sign-in state that carries caller-chosen data. An attacker who knew a user's email could forge a profile and sign in as them. CVSS 7.4, fixed in 1.7.7.",
    date: "2026-09-30",
    status: "Published",
    url: "https://github.com/better-auth/better-auth/security/advisories/GHSA-r4xp-prcw-77qf",
    tags: ["typescript", "security", "authentication", "cwe-287"],
  },
  {
    type: "pr",
    ref: "#932",
    title: "Stop filling the disk when pulling images with oversized blobs",
    target: "apple/containerization",
    description:
      "Blob downloads accepted a Content-Length larger than the descriptor and never compared the bytes actually received against it, so the write never stopped. Downloads are now bounded by the descriptor size and an oversized body is refused before anything lands on disk. Credited as reporter.",
    date: "2026-09-17",
    status: "Open",
    url: "https://github.com/apple/containerization/pull/932",
    tags: ["swift", "security", "resource-exhaustion", "oci"],
  },
  {
    type: "pr",
    ref: "#931",
    title: "Stop leaking disk space when unpacking images with zstd layers",
    target: "apple/containerization",
    description:
      "Uncompressed zstd layers were written to temp directories with no size limit, and those directories were left behind when decompressing a later layer failed or was cancelled. zstd layers now stream through decompression, so no copy is written to disk. Credited as reporter.",
    date: "2026-09-17",
    status: "Open",
    url: "https://github.com/apple/containerization/pull/931",
    tags: ["swift", "security", "resource-exhaustion", "zstd"],
  },
  {
    type: "pr",
    ref: "#38692",
    title: "Sanitize the Fluentd server strings written to the log",
    target: "wazuh/wazuh",
    description:
      "The fluent-forward module logged three strings straight from the collector — the PONG rejection reason and server hostname, and unexpected HELO keys — without filtering, so a rogue collector could embed CRLF and forge entries in ossec.log. Credited as reporter.",
    date: "2026-09-01",
    status: "Merged",
    url: "https://github.com/wazuh/wazuh/pull/38692",
    tags: ["c", "security", "log-injection", "crlf"],
  },
  {
    type: "cve",
    ref: "CVE-2026-105801",
    title:
      "Malicious OpenAPI documents can cause arbitrary code generation, executed when anyone imports the generated client",
    target: "openapi-generators/openapi-python-client",
    description:
      "The generator interpolated strings from an OpenAPI document into its Jinja templates without escaping, so a crafted document could break out of a literal and write arbitrary Python into the generated client, which then runs on import. CVSS 8.4, fixed in 0.29.1.",
    date: "2026-08-30",
    status: "Published",
    url: "https://github.com/openapi-generators/openapi-python-client/security/advisories/GHSA-5293-mq8x-g3xj",
    tags: ["python", "security", "code-injection", "cwe-94"],
  },
  {
    type: "advisory",
    ref: "GHSA-f689-h8m7-3jp2",
    title:
      "ContainerizationOCI accepts unvalidated OCI descriptor digests, enabling path traversal in the local content store",
    target: "apple/containerization",
    description:
      "OCI descriptor digests were never validated, and the helper that turns a digest into a path only stripped the prefix, so sha256:../../etc/hosts escaped the content store. A malicious registry got a file read oracle on the macOS host. Fixed in containerization 0.42.0.",
    date: "2026-08-30",
    status: "Published",
    url: "https://github.com/apple/containerization/security/advisories/GHSA-f689-h8m7-3jp2",
    tags: ["swift", "security", "path-traversal", "oci"],
  },
  {
    type: "cve",
    ref: "CVE-2026-70407",
    title:
      "Token scope bypass on GET /api/v1/orgs: the read:organization check ran after the handler that answered the request",
    target: "go-gitea/gitea",
    description:
      "Gitea listed the scope check after the handler that answered the request, so GET /api/v1/orgs never enforced read:organization. Any token could list organization metadata, and a site-admin token also returned private and limited orgs. Fixed in 1.27.3.",
    date: "2026-08-29",
    status: "Published",
    url: "https://github.com/go-gitea/gitea/security/advisories/GHSA-ww9q-7j5q-hrv5",
    tags: ["go", "security", "access-control", "cwe-285"],
  },
  {
    type: "cve",
    ref: "CVE-2026-71184",
    title:
      "Gitea Actions: fork pull request approval bypass via pull_request_review_comment (missing WithPullRequest)",
    target: "go-gitea/gitea",
    description:
      "The review notifier left the pull request off its notification, so a pull_request_review_comment run skipped the fork approval gate. Forking a repository and leaving a review comment ran attacker workflow code on its runners. CVSS 8.8, fixed in 1.27.3.",
    date: "2026-08-29",
    status: "Published",
    url: "https://github.com/go-gitea/gitea/security/advisories/GHSA-7w2r-xwp6-mh6c",
    tags: ["go", "security", "ci-cd", "cwe-863"],
  },
  {
    type: "cve",
    ref: "CVE-2026-66874",
    title:
      "A fork pull request author can satisfy a required Actions status check without any workflow running",
    target: "go-gitea/gitea",
    description:
      "Gitea writes a synthetic skipped status for workflows excluded by their own filters, and skipped counts as success. A fork author could name a workflow after a required check and give it filters that never match, turning the check green with no run. Fixed in 1.27.3.",
    date: "2026-08-29",
    status: "Published",
    url: "https://github.com/go-gitea/gitea/security/advisories/GHSA-5xp7-r6cr-39ff",
    tags: ["go", "security", "ci-cd", "branch-protection"],
  },
  {
    type: "cve",
    ref: "CVE-2026-78433",
    title:
      "Attachments created before the January 2026 cutoff skip the cross repository check, serving private attachments through any public repository's path",
    target: "go-gitea/gitea",
    description:
      "The cross repository check on attachments was gated on the creation timestamp instead of the owning repository ID, so anyone with an attachment UUID could pull a private repository's attachments through a public repository's path, unauthenticated. Fixed in 1.27.3.",
    date: "2026-08-29",
    status: "Published",
    url: "https://github.com/go-gitea/gitea/security/advisories/GHSA-frpv-2xgv-wxpq",
    tags: ["go", "security", "access-control", "cwe-639"],
  },
  {
    type: "pr",
    ref: "#38686",
    title: "Verify the Fluentd server identity in the fluent-forward module",
    target: "wazuh/wazuh",
    description:
      "The fluent-forward module verified the collector's certificate chain but never that the certificate matched the configured address, and it parsed the shared key digest out of the PONG without comparing it. The fix authenticates both. Credited as reporter.",
    date: "2026-08-28",
    status: "Merged",
    url: "https://github.com/wazuh/wazuh/pull/38686",
    tags: ["c", "security", "tls", "authentication"],
  },
  {
    type: "issue",
    ref: "#38684",
    title:
      "Agent HTTPS transport defaults to verification_mode none, so a default install performs no TLS certificate verification",
    target: "wazuh/wazuh",
    description:
      "The 5.x agent sets verification_mode to none and no shipped template overrides it, so a default install does no TLS verification at all. Anyone on the path can impersonate the manager, force re-enrollment, and reach root through active_response. Resolved by #38786.",
    date: "2026-08-28",
    status: "Resolved",
    url: "https://github.com/wazuh/wazuh/issues/38684",
    tags: ["c", "security", "tls", "insecure-defaults"],
  },
  {
    type: "issue",
    ref: "#38683",
    title:
      "remoted /download serves any group's merged.mg to any authenticated agent, no membership check",
    target: "wazuh/wazuh",
    description:
      "remoted's POST /download authenticates the calling agent but never checks that it belongs to the group it asks for, so any agent can fetch any group's merged.mg and the credentials inside its agent.conf. Filed as an issue since the code is unreleased. Resolved by #39144.",
    date: "2026-08-28",
    status: "Resolved",
    url: "https://github.com/wazuh/wazuh/issues/38683",
    tags: ["cpp", "security", "access-control", "idor"],
  },
  {
    type: "advisory",
    ref: "GHSA-f2v7-35mm-3hx7",
    title:
      "manager/maven-wrapper: Command injection via unescaped distributionType",
    target: "renovatebot/renovate",
    description:
      "The Maven Wrapper manager interpolated distributionType out of a repository's maven-wrapper.properties into the command it runs without escaping, so a crafted value executed arbitrary code as the Renovate user. CVSS 7.8, fixed in 44.14.7.",
    date: "2026-08-27",
    status: "Published",
    url: "https://github.com/renovatebot/renovate/security/advisories/GHSA-f2v7-35mm-3hx7",
    tags: ["typescript", "security", "command-injection", "cwe-78"],
  },
  {
    type: "advisory",
    ref: "GHSA-v85g-rq5w-c46q",
    title: "manager/mix: Command injection via unescaped organization",
    target: "renovatebot/renovate",
    description:
      "The Mix manager built its hex authentication command from an unescaped organization parsed out of a private dependency name, allowing argument injection and, under binarySource=docker, shell metacharacters. CVSS 7.0, fixed in 44.14.7.",
    date: "2026-08-27",
    status: "Published",
    url: "https://github.com/renovatebot/renovate/security/advisories/GHSA-v85g-rq5w-c46q",
    tags: ["typescript", "security", "command-injection", "cwe-78"],
  },
  {
    type: "pr",
    ref: "#7910",
    title:
      "Normalize request path in remote admin access-control check (defense-in-depth)",
    target: "caddyserver/caddy",
    description:
      "Fix for issue #7909. Cleans both the request path and the allowed path before the segment-boundary check, so dot-dot traversal can no longer satisfy an admin prefix. Regression tests cover encoded, sibling, and collapsed-slash cases.",
    date: "2026-08-25",
    status: "Merged",
    url: "https://github.com/caddyserver/caddy/pull/7910",
    tags: ["go", "security", "hardening"],
  },
  {
    type: "pr",
    ref: "#849",
    title:
      "Guard ext4 extent-tree parsing against out-of-bounds reads on malformed images",
    target: "apple/containerization",
    description:
      "getExtents trusted the entry counts in the on-disk extent headers, but the inode block region holds only 60 bytes, so a header claiming more entries than fit read past the buffer and trapped the process. Bounds-checks every read, with four tests.",
    date: "2026-08-24",
    status: "Open",
    url: "https://github.com/apple/containerization/pull/849",
    tags: ["swift", "security", "ext4", "memory-safety"],
  },
  {
    type: "pr",
    ref: "#848",
    title:
      "Guard ext4 directory-entry parsing against out-of-bounds reads on malformed images",
    target: "apple/containerization",
    description:
      "getDirEntries read directory headers and entry names at attacker-controlled offsets without bounds checks, so a malformed ext4 image was a crash denial of service against any caller listing a directory. Adds two guards and four tests.",
    date: "2026-08-24",
    status: "Open",
    url: "https://github.com/apple/containerization/pull/848",
    tags: ["swift", "security", "ext4", "memory-safety"],
  },
  {
    type: "pr",
    ref: "#10919",
    title: "Deny inherited object members in access-control checks instead of throwing",
    target: "better-auth/better-auth",
    description:
      "Permission resources come straight from the request body, so naming an Object.prototype member like constructor made the lookup return a function, slipped past the unknown-resource guard, and threw a 500 where the contract is fail-closed. Now denies instead.",
    date: "2026-08-21",
    status: "Open",
    url: "https://github.com/better-auth/better-auth/pull/10919",
    tags: ["typescript", "security", "access-control", "prototype-pollution"],
  },
  {
    type: "pr",
    ref: "#10917",
    title: "Support hashed and encrypted OTP storage in the phone-number plugin",
    target: "better-auth/better-auth",
    description:
      "phone-number was the only OTP plugin still storing its code in plain text and comparing it with !==. Adds the same storeOTP option the other plugins have, plus constant-time verification, defaulting to plain so no migration is needed.",
    date: "2026-08-21",
    status: "Open",
    url: "https://github.com/better-auth/better-auth/pull/10917",
    tags: ["typescript", "security", "otp", "cryptography"],
  },
  {
    type: "pr",
    ref: "#38180",
    title: "Enforce password validation for empty passwords in update_user",
    target: "wazuh/wazuh",
    description:
      "update_user gated its password checks behind a truthiness test, so an empty string skipped the length, complexity, and reserved-user rules and was accepted as a password. Fixed by checking for None instead. Credited as reporter.",
    date: "2026-08-05",
    status: "Merged",
    url: "https://github.com/wazuh/wazuh/pull/38180",
    tags: ["python", "security", "auth", "input-validation"],
  },
  {
    type: "pr",
    ref: "#38135",
    title: "Improve login attempt limiting under concurrent requests",
    target: "wazuh/wazuh",
    description:
      "The API counted failed logins only after credential validation finished, so concurrent requests could clear the gate before any of them were recorded and exceed the attempt limit. Counting moved ahead of authentication, under the existing lock.",
    date: "2026-08-04",
    status: "Merged",
    url: "https://github.com/wazuh/wazuh/pull/38135",
    tags: ["python", "security", "race-condition", "auth"],
  },
  {
    type: "issue",
    ref: "#7909",
    title:
      "Normalize request path in remote admin access-control check (defense-in-depth)",
    target: "caddyserver/caddy",
    description:
      "RemoteAdmin's access-control check did a lexical prefix match on the raw request path, so /pki/ca/prod/../../../../load satisfied a prefix scoped to /pki/ca/prod. Not exploitable today, but authorization should not rely on the router. Resolved by #7910.",
    date: "2026-07-27",
    status: "Resolved",
    url: "https://github.com/caddyserver/caddy/issues/7909",
    tags: ["go", "security", "hardening"],
  },
  {
    type: "pr",
    ref: "#3419",
    title: "Add NSE script to detect WordPress \"wp2shell\" pre-auth RCE",
    target: "nmap/nmap",
    description:
      "New http-vuln-cve2026-63030 NSE script that fingerprints WordPress versions affected by the pre-auth RCE chain (CVE-2026-63030 plus CVE-2026-60137). Detection is version-based only, so it sends no crafted requests.",
    date: "2026-07-27",
    status: "Open",
    url: "https://github.com/nmap/nmap/pull/3419",
    tags: ["nse", "lua", "wordpress", "cve"],
  },
  {
    type: "pr",
    ref: "#3873",
    title: "Reject unhashable keys in RESP3 map parsing",
    target: "redis/go-redis",
    description:
      "readMap() panicked when a RESP3 map reply used an unhashable key such as a map or array. It now validates each key and returns a clear parse error instead, with a fuzz test and regression coverage.",
    date: "2026-07-10",
    status: "Merged",
    url: "https://github.com/redis/go-redis/pull/3873",
    tags: ["go", "bugfix", "resp3"],
  },
];
