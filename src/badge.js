// Badge helpers shared by the action. The badge always reads
// "CiteTrust Trust Score X/12" and links to a verification page that explains
// the score is a self-serve public-signal check, not an audit or certification.
export const BADGE_SITE = "https://kushalpuriri7.github.io/citetrust-badge";

export function badgeColor(score, max = 12) {
  if (score >= 9) return "brightgreen";
  if (score >= 6) return "yellow";
  return "red";
}

export function verifyUrl(domain) {
  return BADGE_SITE + "/verify.html?domain=" + encodeURIComponent(domain);
}

export function endpointUrl(domain) {
  return BADGE_SITE + "/data/" + encodeURIComponent(domain) + ".json";
}

export function badgeImageUrl(domain, score, max = 12, style = "endpoint") {
  if (style === "static") {
    return "https://img.shields.io/badge/" + encodeURIComponent("CiteTrust Trust Score") + "-" + score + "%2F" + max + "-" + badgeColor(score, max);
  }
  return "https://img.shields.io/endpoint?url=" + encodeURIComponent(endpointUrl(domain));
}

export function badgeMarkdown(domain, score, max = 12, style = "endpoint") {
  return "[![CiteTrust Trust Score " + score + "/" + max + "](" + badgeImageUrl(domain, score, max, style) + ")](" + verifyUrl(domain) + ")";
}

export function badgeHtml(domain, score, max = 12, style = "endpoint") {
  return '<a href="' + verifyUrl(domain) + '"><img src="' + badgeImageUrl(domain, score, max, style) + '" alt="CiteTrust Trust Score ' + score + "/" + max + '"></a>';
}
