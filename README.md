# CiteTrust Trust Score Action

[![Test CiteTrust Trust Score action](https://github.com/KUSHALPURIRI7/citetrust-trust-action/actions/workflows/test.yml/badge.svg)](https://github.com/KUSHALPURIRI7/citetrust-trust-action/actions/workflows/test.yml)

Score any domain's public trust signals out of 12 in your GitHub workflow, and get a **CiteTrust Trust Score X/12** badge for your README.

One-line usage example (add this step to your workflow):

```yaml
- { uses: KUSHALPURIRI7/citetrust-trust-action@v1, with: { domain: example.com } }
```

Or in block style:

```yaml
- uses: KUSHALPURIRI7/citetrust-trust-action@v1
  with:
    domain: example.com
```

The score comes from the open-source [CiteTrust Trust Scanner](https://github.com/KUSHALPURIRI7/citetrust-trust-scanner). It reads only public pages (respecting robots.txt) and checks 12 signals: trust center or security page, SOC 2 claim, ISO/IEC 27001 claim, subprocessor list, DPA, GDPR mention, CCPA/CPRA mention, AI data-use disclosure, data retention, breach-notification commitment, security contact or vulnerability disclosure, and data residency.

The job summary also shows whether `/.well-known/trust-center.json` ([open draft standard](https://kushalpuriri7.github.io/trust-center-json-spec/)) exists. This is a separate bonus check and does not change the score.

> **Not an audit or certification.** The score is a self-serve, automated check of public web pages. It is not a SOC 2 attestation, an ISO certification, a security audit or a legal opinion.

## Example workflow

```yaml
name: Trust score
on:
  push:
  schedule:
    - cron: "0 6 * * 1"   # every Monday

permissions:
  contents: read

jobs:
  trust-score:
    runs-on: ubuntu-latest
    steps:
      - uses: KUSHALPURIRI7/citetrust-trust-action@v1
        id: trust
        with:
          domain: example.com
          fail-under: 6        # optional: fail the job if the score drops below 6
      - run: echo "Score ${{ steps.trust.outputs.score }}/${{ steps.trust.outputs.max }}"
```

The action writes the full score breakdown, with evidence links and fixes for each gap, to the workflow's job summary, together with a ready-to-paste badge snippet.

## Inputs

| Input | Required | Default | Description |
|---|---|---|---|
| `domain` | yes | | Domain to scan, for example `stripe.com` |
| `fail-under` | no | `0` | Fail the step if the score is below this value (0-12). `0` never fails on score. |
| `badge-style` | no | `static` | `static`: fixed shields.io badge with the score from this run. `endpoint`: badge served from the [CiteTrust badge site](https://kushalpuriri7.github.io/citetrust-badge/), refreshed by its weekly rescan (only for domains listed there). |

## Outputs

| Output | Description |
|---|---|
| `score` | Trust score out of 12 |
| `max` | Maximum score (12) |
| `badge-markdown` | Markdown for a "CiteTrust Trust Score X/12" badge linking to the verification page |
| `badge-html` | HTML for the same badge |
| `result-json` | Full scan result as JSON |
| `trust-center-json` | `true` if a valid `/.well-known/trust-center.json` file was found, otherwise `false` |

## Badge

Paste the `badge-markdown` output into your README:

```markdown
[![CiteTrust Trust Score 10/12](https://img.shields.io/badge/CiteTrust%20Trust%20Score-10%2F12-brightgreen)](https://kushalpuriri7.github.io/citetrust-badge/verify.html?domain=stripe.com)
```

The badge links to a verification page that shows the breakdown and explains what the score does and does not mean. You can also generate badge snippets at [kushalpuriri7.github.io/citetrust-badge](https://kushalpuriri7.github.io/citetrust-badge/).

## About CiteTrust

[CiteTrust](https://citetrust-app.cloud.run) drafts security-questionnaire answers from a company's own policies, with citations, and helps companies publish a public trust page.

## License

MIT. Includes a vendored copy of the MIT-licensed CiteTrust Trust Scanner (see `scanner/`).
